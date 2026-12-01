// Integration tests for bookmarks against a real, migrated and seeded Postgres.
// Only run when RUN_DB_TESTS=1, and on their own (unit tests fake @repo/db):
//
//   RUN_DB_TESTS=1 DATABASE_URL=... bun test server/bookmarks.integration.test.ts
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
  BookmarkError,
  countBookmarks,
  getSavedIdsForSheet,
  listBookmarks,
  setBookmark,
} = await import("./bookmarks");
const { applyProgressChange } = await import("./progress");

const GHOST = "00000000-0000-4000-8000-000000000000";
const stamp = Date.now();

let userId = "";
let otherUserId = "";
let problem = { id: "", title: "" };
let topic = { id: "", title: "", sheetId: "" };
// Temporary content owned by this suite, so cascade tests never touch the seed.
let tempSheetId = "";
let tempTopicId = "";
let tempProblemId = "";

const problemTarget = (id = problem.id) => ({ kind: "problem", id }) as const;
const topicTarget = (id = topic.id) => ({ kind: "topic", id }) as const;
/** Bun's `.rejects` needs a real Promise; Prisma returns a lazy PrismaPromise. */
const run = async (query: () => PromiseLike<unknown>) => {
  await query();
};
const count = (uid = userId) =>
  prisma.bookmark.count({ where: { userId: uid } });

suite("bookmarks (Postgres)", () => {
  beforeAll(async () => {
    const [user, other] = await Promise.all([
      prisma.user.create({
        data: {
          name: "Bookmark Test",
          email: `bookmarks-${stamp}@example.test`,
        },
      }),
      prisma.user.create({
        data: { name: "Other", email: `bookmarks-other-${stamp}@example.test` },
      }),
    ]);
    userId = user.id;
    otherUserId = other.id;

    const seededProblem = await prisma.problem.findFirstOrThrow({
      where: { slug: "two-sum" },
      select: { id: true, title: true },
    });
    problem = seededProblem;
    const seededTopic = await prisma.topic.findFirstOrThrow({
      where: {
        slug: "hashing",
        subject: { sheet: { slug: "dsa-placement-sheet" } },
      },
      select: { id: true, title: true, subject: { select: { sheetId: true } } },
    });
    topic = {
      id: seededTopic.id,
      title: seededTopic.title,
      sheetId: seededTopic.subject.sheetId,
    };

    const sheet = await prisma.sheet.create({
      data: {
        slug: `bookmark-test-${stamp}`,
        title: "Temp",
        description: "Temporary sheet for bookmark tests",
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
            topics: {
              select: { id: true, problems: { select: { id: true } } },
            },
          },
        },
      },
    });
    tempSheetId = sheet.id;
    tempTopicId = sheet.subjects[0]?.topics[0]?.id ?? "";
    tempProblemId = sheet.subjects[0]?.topics[0]?.problems[0]?.id ?? "";
  });

  beforeEach(async () => {
    await prisma.bookmark.deleteMany({
      where: { userId: { in: [userId, otherUserId] } },
    });
    for (const uid of [userId, otherUserId]) {
      await prisma.userProblemProgress.deleteMany({ where: { userId: uid } });
      await prisma.userTopicProgress.deleteMany({ where: { userId: uid } });
      await prisma.userSubjectProgress.deleteMany({ where: { userId: uid } });
      await prisma.userSheetProgress.deleteMany({ where: { userId: uid } });
    }
  });

  afterAll(async () => {
    await prisma.sheet.deleteMany({ where: { id: tempSheetId } });
    await prisma.user.deleteMany({
      where: { id: { in: [userId, otherUserId] } },
    });
    await prisma.$disconnect();
  });

  test("bookmarks a problem", async () => {
    expect(await setBookmark(userId, problemTarget(), true)).toEqual({
      saved: true,
    });
    const row = await prisma.bookmark.findFirstOrThrow({ where: { userId } });
    expect(row).toMatchObject({ problemId: problem.id, topicId: null });
    expect(row.createdAt).toBeInstanceOf(Date);
  });

  test("bookmarks a topic", async () => {
    await setBookmark(userId, topicTarget(), true);
    const row = await prisma.bookmark.findFirstOrThrow({ where: { userId } });
    expect(row).toMatchObject({ topicId: topic.id, problemId: null });
  });

  test("duplicate saves keep one row, sequentially and concurrently", async () => {
    await setBookmark(userId, problemTarget(), true);
    await setBookmark(userId, problemTarget(), true);
    expect(await count()).toBe(1);

    await setBookmark(userId, problemTarget(), false);
    await Promise.all(
      Array.from({ length: 8 }, () =>
        setBookmark(userId, problemTarget(), true),
      ),
    );
    expect(await count()).toBe(1);
  });

  test("removing is idempotent", async () => {
    await setBookmark(userId, topicTarget(), true);
    expect(await setBookmark(userId, topicTarget(), false)).toEqual({
      saved: false,
    });
    expect(await setBookmark(userId, topicTarget(), false)).toEqual({
      saved: false,
    });
    expect(await count()).toBe(0);
  });

  test("the database enforces exactly one target", async () => {
    // Neither and both are rejected by the CHECK constraint.
    await expect(
      run(() => prisma.bookmark.create({ data: { userId } })),
    ).rejects.toThrow(/Bookmark_exactly_one_target_check|constraint/i);
    await expect(
      run(() =>
        prisma.bookmark.create({
          data: { userId, problemId: problem.id, topicId: topic.id },
        }),
      ),
    ).rejects.toThrow(/Bookmark_exactly_one_target_check|constraint/i);
    expect(await count()).toBe(0);
  });

  test("the database enforces one bookmark per user and target", async () => {
    await prisma.bookmark.create({ data: { userId, problemId: problem.id } });
    await expect(
      run(() =>
        prisma.bookmark.create({ data: { userId, problemId: problem.id } }),
      ),
    ).rejects.toThrow(/Unique constraint|P2002/i);
    // Another user may save the same problem.
    await prisma.bookmark.create({
      data: { userId: otherUserId, problemId: problem.id },
    });
    expect(await count()).toBe(1);
    expect(await count(otherUserId)).toBe(1);
  });

  test("invalid targets are rejected and nothing is written", async () => {
    for (const target of [problemTarget(GHOST), topicTarget(GHOST)]) {
      await expect(setBookmark(userId, target, true)).rejects.toBeInstanceOf(
        BookmarkError,
      );
    }
    // A problem id is not a valid topic id, and vice versa.
    await expect(
      setBookmark(userId, topicTarget(problem.id), true),
    ).rejects.toMatchObject({
      code: "not-found",
    });
    await expect(
      setBookmark(userId, problemTarget(topic.id), true),
    ).rejects.toMatchObject({
      code: "not-found",
    });
    expect(await count()).toBe(0);
  });

  test("users only see and remove their own bookmarks", async () => {
    await setBookmark(otherUserId, problemTarget(), true);
    await setBookmark(otherUserId, topicTarget(), true);

    expect(await listBookmarks(userId)).toEqual({ problems: [], topics: [] });
    expect(await countBookmarks(userId)).toEqual({ problems: 0, topics: 0 });
    const ids = await getSavedIdsForSheet(userId, topic.sheetId);
    expect(ids.problemIds.size + ids.topicIds.size).toBe(0);

    // "Removing" as another user leaves the owner's bookmark intact.
    await setBookmark(userId, problemTarget(), false);
    expect(await count(otherUserId)).toBe(2);
  });

  test("lists saved items with their topic, subject, sheet and link back", async () => {
    await setBookmark(userId, problemTarget(), true);
    await setBookmark(userId, topicTarget(), true);
    const { problems, topics } = await listBookmarks(userId);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toMatchObject({
      problem: { id: problem.id, title: "Two Sum" },
      topic: { slug: "array-basics" },
      subject: { slug: "arrays-and-hashing" },
      sheet: { slug: "dsa-placement-sheet" },
      href: "/sheets/dsa-placement-sheet?open=arrays-and-hashing#array-basics",
    });
    expect(topics[0]).toMatchObject({
      topic: { id: topic.id, slug: "hashing" },
      href: "/sheets/dsa-placement-sheet?open=arrays-and-hashing#hashing",
    });
    expect(await countBookmarks(userId)).toEqual({ problems: 1, topics: 1 });
    const ids = await getSavedIdsForSheet(userId, topic.sheetId);
    expect([...ids.problemIds]).toEqual([problem.id]);
    expect([...ids.topicIds]).toEqual([topic.id]);
  });

  test("deleting a problem or topic cascades to its bookmarks", async () => {
    await setBookmark(userId, problemTarget(tempProblemId), true);
    await setBookmark(userId, topicTarget(tempTopicId), true);
    expect(await count()).toBe(2);

    await prisma.problem.delete({ where: { id: tempProblemId } });
    expect(await count()).toBe(1);
    await prisma.topic.delete({ where: { id: tempTopicId } });
    expect(await count()).toBe(0);
  });

  test("deleting a user cascades to their bookmarks", async () => {
    const temp = await prisma.user.create({
      data: { name: "Temp", email: `bookmarks-temp-${stamp}@example.test` },
    });
    await setBookmark(temp.id, problemTarget(), true);
    await setBookmark(temp.id, topicTarget(), true);
    expect(await count(temp.id)).toBe(2);
    await prisma.user.delete({ where: { id: temp.id } });
    expect(await count(temp.id)).toBe(0);
  });

  test("bookmarks and progress are independent", async () => {
    // Bookmarking writes no progress.
    await setBookmark(userId, problemTarget(), true);
    await setBookmark(userId, topicTarget(), true);
    expect(await prisma.userProblemProgress.count({ where: { userId } })).toBe(
      0,
    );
    expect(await prisma.userTopicProgress.count({ where: { userId } })).toBe(0);

    // Completing and un-completing leaves bookmarks untouched.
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
    expect(await count()).toBe(2);

    // Removing a bookmark leaves progress untouched.
    await applyProgressChange(userId, {
      kind: "problem",
      problemId: problem.id,
      completed: true,
    });
    await setBookmark(userId, problemTarget(), false);
    const progress = await prisma.userProblemProgress.findUniqueOrThrow({
      where: { userId_problemId: { userId, problemId: problem.id } },
    });
    expect(progress.isCompleted).toBe(true);
  });
});
