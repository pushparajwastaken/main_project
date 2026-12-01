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
const { setBookmarkAction } = await import("./bookmark-actions");

const PROBLEM = "11111111-1111-4111-8111-111111111111";
const TOPIC = "22222222-2222-4222-8222-222222222222";

beforeEach(() => {
  resetPrismaFake();
  resetAuthApi();
  spyOn(console, "error").mockImplementation(() => {});
});

const progressModels = [
  prismaFake.userProblemProgress,
  prismaFake.userTopicProgress,
  prismaFake.userSubjectProgress,
  prismaFake.userSheetProgress,
];

function expectNoProgressAccess() {
  for (const m of progressModels) {
    expect(m.findMany).not.toHaveBeenCalled();
    expect(m.upsert).not.toHaveBeenCalled();
  }
  expect(prismaFake.$transaction).not.toHaveBeenCalled();
}

describe("signed-out access", () => {
  test("is rejected before any database access", async () => {
    expect(await setBookmarkAction("problem", PROBLEM, true)).toEqual({
      ok: false,
      error: "unauthenticated",
    });
    expect(prismaFake.bookmark.create).not.toHaveBeenCalled();
    expect(prismaFake.bookmark.deleteMany).not.toHaveBeenCalled();
    expect(prismaFake.problem.findUnique).not.toHaveBeenCalled();
    expect(revalidatePathMock).not.toHaveBeenCalled();
  });
});

describe("validation (exactly one target)", () => {
  beforeEach(() => {
    authApi.getSession.mockImplementation(async () => signedInSession);
  });

  test.each([
    ["sheet", PROBLEM, true],
    ["subject", PROBLEM, true],
    ["resource", PROBLEM, true],
    [undefined, PROBLEM, true],
    ["problem", "not-a-uuid", true],
    ["problem", [PROBLEM, TOPIC], true],
    ["problem", { problemId: PROBLEM, topicId: TOPIC }, true],
    ["problem", PROBLEM, "yes"],
  ])("rejects (%p, %p, %p)", async (kind, id, saved) => {
    expect(await setBookmarkAction(kind, id, saved)).toEqual({
      ok: false,
      error: "invalid",
    });
    expect(prismaFake.bookmark.create).not.toHaveBeenCalled();
  });
});

describe("saving and removing", () => {
  beforeEach(() => {
    authApi.getSession.mockImplementation(async () => signedInSession);
    prismaFake.problem.findUnique.mockImplementation(async () => ({
      id: PROBLEM,
    }));
    prismaFake.topic.findUnique.mockImplementation(async () => ({ id: TOPIC }));
  });

  test("saves a problem for the session user only", async () => {
    expect(await setBookmarkAction("problem", PROBLEM, true)).toEqual({
      ok: true,
      saved: true,
    });
    expect(prismaFake.bookmark.create).toHaveBeenCalledWith({
      data: { userId: "user-1", problemId: PROBLEM },
    });
    expect(revalidatePathMock).toHaveBeenCalledWith("/", "layout");
  });

  test("saves a topic with only topicId set", async () => {
    await setBookmarkAction("topic", TOPIC, true);
    expect(prismaFake.bookmark.create).toHaveBeenCalledWith({
      data: { userId: "user-1", topicId: TOPIC },
    });
  });

  test("a client cannot pass a user id", async () => {
    const call = setBookmarkAction as unknown as (
      ...args: unknown[]
    ) => Promise<unknown>;
    await call("problem", PROBLEM, true, "attacker-user-id");
    const [args] = prismaFake.bookmark.create.mock.calls[0] ?? [];
    expect(JSON.stringify(args)).not.toContain("attacker-user-id");
  });

  test("saving an existing bookmark is a no-op", async () => {
    prismaFake.bookmark.findFirst.mockImplementation(async () => ({
      id: "b1",
    }));
    expect(await setBookmarkAction("problem", PROBLEM, true)).toEqual({
      ok: true,
      saved: true,
    });
    expect(prismaFake.bookmark.create).not.toHaveBeenCalled();
  });

  test("a concurrent duplicate (unique violation) still succeeds", async () => {
    prismaFake.bookmark.create.mockImplementation(async () => {
      throw new FakeKnownRequestError("P2002");
    });
    expect(await setBookmarkAction("problem", PROBLEM, true)).toEqual({
      ok: true,
      saved: true,
    });
  });

  test("removing deletes only the session user's bookmark and is idempotent", async () => {
    for (let i = 0; i < 2; i++) {
      expect(await setBookmarkAction("topic", TOPIC, false)).toEqual({
        ok: true,
        saved: false,
      });
    }
    expect(prismaFake.bookmark.deleteMany).toHaveBeenCalledTimes(2);
    for (const [args] of prismaFake.bookmark.deleteMany.mock.calls) {
      expect(args).toEqual({ where: { userId: "user-1", topicId: TOPIC } });
    }
  });

  test("unknown targets are rejected when saving", async () => {
    prismaFake.problem.findUnique.mockImplementation(async () => null);
    expect(await setBookmarkAction("problem", PROBLEM, true)).toEqual({
      ok: false,
      error: "not-found",
    });
    expect(prismaFake.bookmark.create).not.toHaveBeenCalled();
    expect(revalidatePathMock).not.toHaveBeenCalled();
  });

  test("never touches progress tracking", async () => {
    await setBookmarkAction("problem", PROBLEM, true);
    await setBookmarkAction("topic", TOPIC, true);
    await setBookmarkAction("problem", PROBLEM, false);
    expectNoProgressAccess();
  });

  test("unexpected database errors are generic", async () => {
    prismaFake.bookmark.create.mockImplementation(async () => {
      throw new Error("connection reset");
    });
    expect(await setBookmarkAction("problem", PROBLEM, true)).toEqual({
      ok: false,
      error: "failed",
    });
  });
});
