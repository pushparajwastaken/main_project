import { beforeEach, describe, expect, spyOn, test } from "bun:test";
import {
  authApi,
  FakeKnownRequestError,
  installServerMocks,
  prismaFake,
  resetAuthApi,
  resetPrismaFake,
  revalidatePathMock,
  signedInSession,
} from "./test-helpers";

installServerMocks();
const { deleteNoteAction, getNoteAction, saveNoteAction } =
  await import("./note-actions");

const PROBLEM = "11111111-1111-4111-8111-111111111111";
const where = { userId_problemId: { userId: "user-1", problemId: PROBLEM } };
const updatedAt = new Date("2026-12-01T10:00:00Z");

beforeEach(() => {
  resetPrismaFake();
  resetAuthApi();
  spyOn(console, "error").mockImplementation(() => {});
});

/** Every write the notes code could make. */
function noteWrites() {
  const m = prismaFake.problemNote;
  return [m.upsert, m.create, m.update, m.deleteMany];
}

function expectNoNoteWrites() {
  for (const fn of noteWrites()) expect(fn).not.toHaveBeenCalled();
}

describe("signed-out access", () => {
  test("every action is rejected before any database access", async () => {
    const unauthenticated = { ok: false, error: "unauthenticated" } as const;
    expect(await getNoteAction(PROBLEM)).toEqual(unauthenticated);
    expect(await saveNoteAction(PROBLEM, "note")).toEqual(unauthenticated);
    expect(await deleteNoteAction(PROBLEM)).toEqual(unauthenticated);
    expect(prismaFake.problemNote.findUnique).not.toHaveBeenCalled();
    expect(prismaFake.problem.findUnique).not.toHaveBeenCalled();
    expectNoNoteWrites();
    expect(revalidatePathMock).not.toHaveBeenCalled();
  });

  test("a failed session lookup (database down) returns failed instead of throwing", async () => {
    authApi.getSession.mockImplementation(async () => {
      throw new Error("Query read timeout");
    });
    const failed = { ok: false, error: "failed" } as const;
    expect(await getNoteAction(PROBLEM)).toEqual(failed);
    expect(await saveNoteAction(PROBLEM, "note")).toEqual(failed);
    expect(await deleteNoteAction(PROBLEM)).toEqual(failed);
    expect(prismaFake.problem.findUnique).not.toHaveBeenCalled();
    expectNoNoteWrites();
    expect(revalidatePathMock).not.toHaveBeenCalled();
  });
});

describe("validation", () => {
  beforeEach(() => {
    authApi.getSession.mockImplementation(async () => signedInSession);
  });

  test.each([
    ["not-a-uuid"],
    [undefined],
    [null],
    [[PROBLEM]],
    [{ problemId: PROBLEM }],
  ])("rejects problem id %p", async (problemId) => {
    const invalid = { ok: false, error: "invalid" } as const;
    expect(await getNoteAction(problemId)).toEqual(invalid);
    expect(await saveNoteAction(problemId, "note")).toEqual(invalid);
    expect(await deleteNoteAction(problemId)).toEqual(invalid);
    expect(prismaFake.problemNote.findUnique).not.toHaveBeenCalled();
    expectNoNoteWrites();
  });

  test.each([[undefined], [null], [42], [["a"]], [{ text: "a" }]])(
    "rejects non-text content %p",
    async (content) => {
      expect(await saveNoteAction(PROBLEM, content)).toEqual({
        ok: false,
        error: "invalid",
      });
      expectNoNoteWrites();
    },
  );
});

describe("saving", () => {
  beforeEach(() => {
    authApi.getSession.mockImplementation(async () => signedInSession);
    prismaFake.problem.findUnique.mockImplementation(async () => ({
      id: PROBLEM,
    }));
    prismaFake.problemNote.upsert.mockImplementation(async (args) => ({
      content: (args as { create: { content: string } }).create.content,
      updatedAt,
    }));
  });

  test("creates or updates the session user's note with one upsert", async () => {
    expect(await saveNoteAction(PROBLEM, "Two pointers. O(n).")).toEqual({
      ok: true,
      note: { content: "Two pointers. O(n).", updatedAt },
    });
    expect(prismaFake.problemNote.upsert).toHaveBeenCalledTimes(1);
    expect(prismaFake.problemNote.upsert.mock.calls[0]?.[0]).toMatchObject({
      where,
      create: {
        userId: "user-1",
        problemId: PROBLEM,
        content: "Two pointers. O(n).",
      },
      update: { content: "Two pointers. O(n)." },
    });
    expect(revalidatePathMock).toHaveBeenCalledWith("/", "layout");
  });

  test("editing replaces the content (still one row per user and problem)", async () => {
    prismaFake.problemNote.findUnique.mockImplementation(async () => ({
      content: "old",
      updatedAt,
    }));
    await saveNoteAction(PROBLEM, "new insight");
    expect(prismaFake.problemNote.upsert.mock.calls[0]?.[0]).toMatchObject({
      where,
      update: { content: "new insight" },
    });
    expect(prismaFake.problemNote.create).not.toHaveBeenCalled();
  });

  test("a client cannot pass a user id", async () => {
    const call = saveNoteAction as unknown as (
      ...args: unknown[]
    ) => Promise<unknown>;
    await call(PROBLEM, "note", "attacker-user-id");
    const [args] = prismaFake.problemNote.upsert.mock.calls[0] ?? [];
    expect(JSON.stringify(args)).not.toContain("attacker-user-id");
    expect(JSON.stringify(args)).toContain("user-1");
  });

  test("normalises the text before storing it", async () => {
    await saveNoteAction(
      PROBLEM,
      "  \r\nkey insight:\r\n\tsort first\u0000  \n",
    );
    expect(prismaFake.problemNote.upsert.mock.calls[0]?.[0]).toMatchObject({
      create: { content: "key insight:\n\tsort first" },
    });
  });

  test.each([[""], ["   "], ["\n\t \r\n"]])(
    "empty content %p deletes the note instead",
    async (content) => {
      expect(await saveNoteAction(PROBLEM, content)).toEqual({
        ok: true,
        note: null,
      });
      expect(prismaFake.problemNote.deleteMany).toHaveBeenCalledWith({
        where: { userId: "user-1", problemId: PROBLEM },
      });
      expect(prismaFake.problemNote.upsert).not.toHaveBeenCalled();
      expect(revalidatePathMock).toHaveBeenCalledWith("/", "layout");
    },
  );

  test("accepts exactly 2,000 characters, counting emoji as one", async () => {
    const content = "😀".repeat(2000); // 4,000 UTF-16 units
    expect(await saveNoteAction(PROBLEM, content)).toMatchObject({ ok: true });
    expect(prismaFake.problemNote.upsert).toHaveBeenCalledTimes(1);
  });

  test("rejects 2,001 characters without writing", async () => {
    expect(await saveNoteAction(PROBLEM, "a".repeat(2001))).toEqual({
      ok: false,
      error: "too-long",
    });
    expectNoNoteWrites();
    expect(revalidatePathMock).not.toHaveBeenCalled();
  });

  test("surrounding whitespace doesn't count toward the limit", async () => {
    const content = `\n\n${"a".repeat(2000)}   \n`;
    expect(await saveNoteAction(PROBLEM, content)).toMatchObject({ ok: true });
  });

  test("very large payloads are rejected as too long", async () => {
    expect(await saveNoteAction(PROBLEM, "a".repeat(50_000))).toEqual({
      ok: false,
      error: "too-long",
    });
    expect(prismaFake.problem.findUnique).not.toHaveBeenCalled();
  });

  test("unknown problems are rejected", async () => {
    prismaFake.problem.findUnique.mockImplementation(async () => null);
    expect(await saveNoteAction(PROBLEM, "note")).toEqual({
      ok: false,
      error: "not-found",
    });
    expectNoNoteWrites();
    expect(revalidatePathMock).not.toHaveBeenCalled();
  });

  test("a problem deleted mid-save (foreign key violation) is not-found", async () => {
    prismaFake.problemNote.upsert.mockImplementation(async () => {
      throw new FakeKnownRequestError("P2003");
    });
    expect(await saveNoteAction(PROBLEM, "note")).toEqual({
      ok: false,
      error: "not-found",
    });
  });

  test("saving the stored text again writes nothing", async () => {
    prismaFake.problemNote.findUnique.mockImplementation(async () => ({
      content: "same",
      updatedAt,
    }));
    expect(await saveNoteAction(PROBLEM, "  same \n")).toEqual({
      ok: true,
      note: { content: "same", updatedAt },
    });
    expectNoNoteWrites();
  });

  test("a concurrent first save (unique violation) retries as an update", async () => {
    prismaFake.problemNote.upsert.mockImplementation(async () => {
      throw new FakeKnownRequestError("P2002");
    });
    prismaFake.problemNote.update.mockImplementation(async () => ({
      content: "mine",
      updatedAt,
    }));
    expect(await saveNoteAction(PROBLEM, "mine")).toEqual({
      ok: true,
      note: { content: "mine", updatedAt },
    });
    expect(prismaFake.problemNote.update).toHaveBeenCalledWith({
      where,
      data: { content: "mine" },
      select: { content: true, updatedAt: true },
    });
  });

  test("unexpected database errors are generic", async () => {
    prismaFake.problemNote.upsert.mockImplementation(async () => {
      throw new Error("connection reset");
    });
    expect(await saveNoteAction(PROBLEM, "note")).toEqual({
      ok: false,
      error: "failed",
    });
    expect(revalidatePathMock).not.toHaveBeenCalled();
  });
});

describe("reading and deleting", () => {
  beforeEach(() => {
    authApi.getSession.mockImplementation(async () => signedInSession);
  });

  test("reads only the session user's note", async () => {
    prismaFake.problemNote.findUnique.mockImplementation(async () => ({
      content: "mine",
      updatedAt,
    }));
    expect(await getNoteAction(PROBLEM)).toEqual({
      ok: true,
      note: { content: "mine", updatedAt },
    });
    expect(prismaFake.problemNote.findUnique).toHaveBeenCalledWith({
      where,
      select: { content: true, updatedAt: true },
    });
  });

  test("no note is null, not an error", async () => {
    expect(await getNoteAction(PROBLEM)).toEqual({ ok: true, note: null });
  });

  test("delete is scoped to the session user and idempotent", async () => {
    prismaFake.problemNote.deleteMany
      .mockImplementationOnce(async () => ({ count: 1 }))
      .mockImplementationOnce(async () => ({ count: 0 }));
    expect(await deleteNoteAction(PROBLEM)).toEqual({ ok: true });
    expect(await deleteNoteAction(PROBLEM)).toEqual({ ok: true });
    for (const [args] of prismaFake.problemNote.deleteMany.mock.calls) {
      expect(args).toEqual({ where: { userId: "user-1", problemId: PROBLEM } });
    }
    expect(revalidatePathMock).toHaveBeenCalledWith("/", "layout");
  });

  test("read and delete failures are generic", async () => {
    prismaFake.problemNote.findUnique.mockImplementation(async () => {
      throw new Error("timeout");
    });
    prismaFake.problemNote.deleteMany.mockImplementation(async () => {
      throw new Error("timeout");
    });
    const failed = { ok: false, error: "failed" } as const;
    expect(await getNoteAction(PROBLEM)).toEqual(failed);
    expect(await deleteNoteAction(PROBLEM)).toEqual(failed);
  });
});

describe("independence from bookmarks and progress", () => {
  test("notes never read or write bookmarks or progress", async () => {
    authApi.getSession.mockImplementation(async () => signedInSession);
    prismaFake.problem.findUnique.mockImplementation(async () => ({
      id: PROBLEM,
    }));
    await saveNoteAction(PROBLEM, "note");
    await getNoteAction(PROBLEM);
    await saveNoteAction(PROBLEM, "");
    await deleteNoteAction(PROBLEM);

    const others = [
      prismaFake.bookmark,
      prismaFake.userProblemProgress,
      prismaFake.userTopicProgress,
      prismaFake.userSubjectProgress,
      prismaFake.userSheetProgress,
    ];
    for (const m of others) {
      for (const fn of Object.values(m)) expect(fn).not.toHaveBeenCalled();
    }
    expect(prismaFake.$transaction).not.toHaveBeenCalled();
    expect(prismaFake.$executeRaw).not.toHaveBeenCalled();
  });
});
