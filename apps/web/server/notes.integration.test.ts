// Integration tests for problem notes against a real, migrated and seeded
// Postgres. Only run when RUN_DB_TESTS=1, and on their own (unit tests fake
// @repo/db):
//
//   RUN_DB_TESTS=1 DATABASE_URL=... bun test server/notes.integration.test.ts
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  mock,
  test,
} from "bun:test";

mock.module("server-only", () => ({}));
const enabled = process.env.RUN_DB_TESTS === "1";
const suite = enabled ? describe : describe.skip;

const { prisma } = await import("@repo/db");
const {
  deleteNote,
  getNote,
  getNotedProblemIdsForSheet,
  listNotes,
  NoteError,
  saveNote,
} = await import("./notes");
const { setBookmark } = await import("./bookmarks");
const { applyProgressChange } = await import("./progress");

const GHOST = "00000000-0000-4000-8000-000000000000";
const stamp = Date.now();

let userId = "";
let otherUserId = "";
let problem = { id: "", sheetId: "" };
// Temporary content owned by this suite, so cascade tests never touch the seed.
let tempSheetId = "";
let tempProblemId = "";

/** Bun's `.rejects` needs a real Promise; Prisma returns a lazy PrismaPromise. */
const run = async (query: () => PromiseLike<unknown>) => {
  await query();
};
const count = (uid = userId) =>
  prisma.problemNote.count({ where: { userId: uid } });

suite("problem notes (Postgres)", () => {
  beforeAll(async () => {
    const [user, other] = await Promise.all([
      prisma.user.create({
        data: { name: "Notes Test", email: `notes-${stamp}@example.test` },
      }),
      prisma.user.create({
        data: { name: "Other", email: `notes-other-${stamp}@example.test` },
      }),
    ]);
    userId = user.id;
    otherUserId = other.id;

    const seeded = await prisma.problem.findFirstOrThrow({
      where: {
        slug: "two-sum",
        topic: { subject: { sheet: { slug: "dsa-placement-sheet" } } },
      },
      select: {
        id: true,
        topic: { select: { subject: { select: { sheetId: true } } } },
      },
    });
    problem = { id: seeded.id, sheetId: seeded.topic.subject.sheetId };

    const sheet = await prisma.sheet.create({
      data: {
        slug: `notes-test-${stamp}`,
        title: "Temp",
        description: "Temporary sheet for note tests",
        position: 999,
        subjects: {
          create: {
            slug: "temp",
            title: "Temp",
            description: "",
            topics: {
              create: {
                slug: "temp-topic",
                title: "Temp topic",
                hasProblems: true,
                problems: {
                  create: { slug: "temp-problem", title: "Temp problem" },
                },
              },
            },
          },
        },
      },
      select: {
        id: true,
        subjects: {
          select: {
            topics: { select: { problems: { select: { id: true } } } },
          },
        },
      },
    });
    tempSheetId = sheet.id;
    tempProblemId = sheet.subjects[0]?.topics[0]?.problems[0]?.id ?? "";
  });

  beforeEach(async () => {
    const users = { userId: { in: [userId, otherUserId] } };
    await prisma.problemNote.deleteMany({ where: users });
    await prisma.bookmark.deleteMany({ where: users });
    await prisma.userProblemProgress.deleteMany({ where: users });
    await prisma.userTopicProgress.deleteMany({ where: users });
    await prisma.userSubjectProgress.deleteMany({ where: users });
    await prisma.userSheetProgress.deleteMany({ where: users });
  });

  afterAll(async () => {
    await prisma.sheet.deleteMany({ where: { id: tempSheetId } });
    await prisma.user.deleteMany({
      where: { id: { in: [userId, otherUserId] } },
    });
    await prisma.$disconnect();
  });

  test("creates, reads, edits and deletes a note", async () => {
    const created = await saveNote(userId, problem.id, "  Hash map. O(n).\n");
    expect(created).toMatchObject({ content: "Hash map. O(n)." });
    expect(await getNote(userId, problem.id)).toEqual(created);

    const row = await prisma.problemNote.findUniqueOrThrow({
      where: { userId_problemId: { userId, problemId: problem.id } },
    });
    expect(row.createdAt).toBeInstanceOf(Date);

    const edited = await saveNote(userId, problem.id, "Complement lookup.");
    expect(edited?.content).toBe("Complement lookup.");
    expect(edited?.updatedAt.getTime() ?? 0).toBeGreaterThanOrEqual(
      created?.updatedAt.getTime() ?? Infinity,
    );
    expect(await count()).toBe(1);

    expect(await deleteNote(userId, problem.id)).toEqual({ deleted: true });
    expect(await getNote(userId, problem.id)).toBeNull();
  });

  test("saving an empty note deletes it; deleting twice is a no-op", async () => {
    await saveNote(userId, problem.id, "temp");
    expect(await saveNote(userId, problem.id, " \n\t ")).toBeNull();
    expect(await count()).toBe(0);
    expect(await deleteNote(userId, problem.id)).toEqual({ deleted: false });
    // An empty first save creates nothing.
    expect(await saveNote(userId, problem.id, "")).toBeNull();
    expect(await count()).toBe(0);
  });

  test("saving the same text again keeps the last-updated time", async () => {
    const first = await saveNote(userId, problem.id, "same");
    const again = await saveNote(userId, problem.id, "same  ");
    expect(again?.updatedAt.getTime()).toBe(first?.updatedAt.getTime());
  });

  test("duplicate saves keep one row, sequentially and concurrently", async () => {
    await saveNote(userId, problem.id, "a");
    await saveNote(userId, problem.id, "a");
    expect(await count()).toBe(1);

    await deleteNote(userId, problem.id);
    const results = await Promise.all(
      Array.from({ length: 8 }, (_, i) =>
        saveNote(userId, problem.id, `draft ${i}`),
      ),
    );
    expect(await count()).toBe(1);
    const stored = await getNote(userId, problem.id);
    expect(results.map((r) => r?.content)).toContain(stored?.content);
  });

  test("the 2,000-character limit holds in the app and the database", async () => {
    const max = "é".repeat(2000);
    expect((await saveNote(userId, problem.id, max))?.content).toBe(max);
    await expect(saveNote(userId, problem.id, `${max}x`)).rejects.toMatchObject(
      { code: "too-long" },
    );
    expect((await getNote(userId, problem.id))?.content).toBe(max);

    // Writing past the service still fails: VARCHAR(2000).
    await expect(
      run(() =>
        prisma.problemNote.update({
          where: { userId_problemId: { userId, problemId: problem.id } },
          data: { content: "a".repeat(2001) },
        }),
      ),
    ).rejects.toThrow(/too long|P2000/i);
  });

  test("the database rejects blank content and duplicate (user, problem) rows", async () => {
    await expect(
      run(() =>
        prisma.problemNote.create({
          data: { userId, problemId: problem.id, content: " \n " },
        }),
      ),
    ).rejects.toThrow(/ProblemNote_content_not_blank_check|constraint/i);

    await prisma.problemNote.create({
      data: { userId, problemId: problem.id, content: "one" },
    });
    await expect(
      run(() =>
        prisma.problemNote.create({
          data: { userId, problemId: problem.id, content: "two" },
        }),
      ),
    ).rejects.toThrow(/Unique constraint|P2002/i);
  });

  test("notes on unknown problems are rejected and nothing is written", async () => {
    await expect(saveNote(userId, GHOST, "note")).rejects.toBeInstanceOf(
      NoteError,
    );
    await expect(saveNote(userId, GHOST, "note")).rejects.toMatchObject({
      code: "not-found",
    });
    expect(await count()).toBe(0);
  });

  test("users only see and change their own notes", async () => {
    await saveNote(otherUserId, problem.id, "theirs");

    expect(await getNote(userId, problem.id)).toBeNull();
    expect(await listNotes(userId)).toEqual([]);
    const ids = await getNotedProblemIdsForSheet(userId, problem.sheetId);
    expect(ids.size).toBe(0);

    // Writing and deleting as another user never touches the owner's note.
    await saveNote(userId, problem.id, "mine");
    await deleteNote(userId, problem.id);
    expect((await getNote(otherUserId, problem.id))?.content).toBe("theirs");
  });

  test("lists notes, newest-updated first, with context and a link back", async () => {
    await saveNote(userId, tempProblemId, "older");
    await saveNote(userId, problem.id, "Use a map.\n\nOne pass.");
    const notes = await listNotes(userId);
    expect(notes.map((n) => n.problem.id)).toEqual([problem.id, tempProblemId]);
    expect(notes[0]).toMatchObject({
      content: "Use a map.\n\nOne pass.",
      preview: "Use a map. One pass.",
      problem: { title: "Two Sum" },
      topic: { slug: "array-basics" },
      subject: { slug: "arrays-and-hashing" },
      sheet: { slug: "dsa-placement-sheet" },
      href: "/sheets/dsa-placement-sheet?open=arrays-and-hashing#array-basics",
    });
    const ids = await getNotedProblemIdsForSheet(userId, problem.sheetId);
    expect([...ids]).toEqual([problem.id]);
  });

  test("deleting a problem cascades to its notes", async () => {
    await saveNote(userId, tempProblemId, "will go");
    await saveNote(otherUserId, tempProblemId, "will go too");
    await prisma.problem.delete({ where: { id: tempProblemId } });
    expect(
      await prisma.problemNote.count({ where: { problemId: tempProblemId } }),
    ).toBe(0);
  });

  test("deleting a user cascades to their notes", async () => {
    const temp = await prisma.user.create({
      data: { name: "Temp", email: `notes-temp-${stamp}@example.test` },
    });
    await saveNote(temp.id, problem.id, "note");
    expect(await count(temp.id)).toBe(1);
    await prisma.user.delete({ where: { id: temp.id } });
    expect(await count(temp.id)).toBe(0);
  });

  test("notes are independent of bookmarks", async () => {
    // A note writes no bookmark, and survives removing the bookmark.
    await saveNote(userId, problem.id, "keep me");
    expect(await prisma.bookmark.count({ where: { userId } })).toBe(0);
    await setBookmark(userId, { kind: "problem", id: problem.id }, true);
    await setBookmark(userId, { kind: "problem", id: problem.id }, false);
    expect((await getNote(userId, problem.id))?.content).toBe("keep me");
    expect((await listNotes(userId)).map((n) => n.problem.id)).toEqual([
      problem.id,
    ]);

    // Deleting a note leaves the bookmark alone.
    await setBookmark(userId, { kind: "problem", id: problem.id }, true);
    await deleteNote(userId, problem.id);
    expect(await prisma.bookmark.count({ where: { userId } })).toBe(1);
  });

  test("notes are independent of progress", async () => {
    await saveNote(userId, problem.id, "note");
    expect(await prisma.userProblemProgress.count({ where: { userId } })).toBe(
      0,
    );

    await applyProgressChange(userId, {
      kind: "problem",
      problemId: problem.id,
      completed: true,
    });
    await applyProgressChange(userId, {
      kind: "problem",
      problemId: problem.id,
      completed: false,
    });
    expect((await getNote(userId, problem.id))?.content).toBe("note");

    await applyProgressChange(userId, {
      kind: "problem",
      problemId: problem.id,
      completed: true,
    });
    await deleteNote(userId, problem.id);
    const progress = await prisma.userProblemProgress.findUniqueOrThrow({
      where: { userId_problemId: { userId, problemId: problem.id } },
    });
    expect(progress.isCompleted).toBe(true);
  });
});
