import { beforeEach, describe, expect, spyOn, test } from "bun:test";
import {
  authApi,
  installServerMocks,
  prismaFake,
  resetAuthApi,
  resetPrismaFake,
  revalidatePathMock,
  signedInSession,
} from "./test-helpers";

installServerMocks();
const { setProblemCompletion, setTopicStudied } =
  await import("./progress-actions");

const PROBLEM = "11111111-1111-4111-8111-111111111111";
const TOPIC = "22222222-2222-4222-8222-222222222222";
const READING = "33333333-3333-4333-8333-333333333333";

const topicRow = (hasProblems: boolean, id = TOPIC) => ({
  id,
  hasProblems,
  subjectId: "subject-1",
  subject: { sheetId: "sheet-1" },
});

/** A one-subject sheet: TOPIC has PROBLEM; READING is a reading topic. */
function seedFakeSheet() {
  prismaFake.problem.findUnique.mockImplementation(async () => ({
    topic: topicRow(true),
  }));
  prismaFake.topic.findUnique.mockImplementation(async (args) =>
    (args as { where: { id: string } }).where.id === READING
      ? topicRow(false, READING)
      : topicRow(true),
  );
  prismaFake.sheet.findUnique.mockImplementation(async () => ({
    id: "sheet-1",
    subjects: [
      {
        id: "subject-1",
        topics: [
          { id: TOPIC, hasProblems: true, problems: [{ id: PROBLEM }] },
          { id: READING, hasProblems: false, problems: [] },
        ],
      },
    ],
  }));
}

beforeEach(() => {
  resetPrismaFake();
  resetAuthApi();
  spyOn(console, "error").mockImplementation(() => {});
});

describe("authentication", () => {
  test.each([
    ["setProblemCompletion", () => setProblemCompletion(PROBLEM, true)],
    ["setTopicStudied", () => setTopicStudied(READING, true)],
  ])(
    "%s rejects signed-out users before touching the database",
    async (_, call) => {
      expect(await call()).toEqual({ ok: false, error: "unauthenticated" });
      expect(prismaFake.$transaction).not.toHaveBeenCalled();
      expect(prismaFake.problem.findUnique).not.toHaveBeenCalled();
      expect(revalidatePathMock).not.toHaveBeenCalled();
    },
  );
});

describe("validation", () => {
  beforeEach(() => {
    authApi.getSession.mockImplementation(async () => signedInSession);
  });

  test.each([
    ["not-a-uuid", true],
    ["", true],
    [42, true],
    [PROBLEM, "yes"],
    [PROBLEM, undefined],
    [{ id: PROBLEM }, true],
  ])("rejects (%p, %p)", async (id, completed) => {
    expect(await setProblemCompletion(id, completed)).toEqual({
      ok: false,
      error: "invalid",
    });
    expect(prismaFake.$transaction).not.toHaveBeenCalled();
  });
});

describe("authorization and ownership", () => {
  beforeEach(() => {
    authApi.getSession.mockImplementation(async () => signedInSession);
    seedFakeSheet();
  });

  test("writes only for the session user and locks that user's sheet", async () => {
    expect(await setProblemCompletion(PROBLEM, true)).toEqual({ ok: true });

    const lockValues = prismaFake.$executeRaw.mock.calls[0]?.slice(1);
    expect(lockValues).toEqual(["progress:user-1:sheet-1"]);

    for (const upsert of [
      prismaFake.userProblemProgress.upsert,
      prismaFake.userTopicProgress.upsert,
      prismaFake.userSubjectProgress.upsert,
      prismaFake.userSheetProgress.upsert,
    ]) {
      expect(upsert).toHaveBeenCalled();
      for (const [args] of upsert.mock.calls) {
        const { create } = args as { create: { userId: string } };
        expect(create.userId).toBe("user-1");
      }
    }
  });

  test("there is no way to pass a user id: extra arguments are ignored", async () => {
    // A tampered client could send more arguments; the action has no userId
    // parameter, so they never reach the database.
    const call = setProblemCompletion as unknown as (
      ...args: unknown[]
    ) => Promise<unknown>;
    await call(PROBLEM, true, "attacker-user-id");
    const [args] = prismaFake.userProblemProgress.upsert.mock.calls[0] ?? [];
    expect(JSON.stringify(args)).not.toContain("attacker-user-id");
  });

  test("revalidates pages after a successful write", async () => {
    await setProblemCompletion(PROBLEM, true);
    expect(revalidatePathMock).toHaveBeenCalledWith("/", "layout");
  });

  test("unknown problems are reported as not found", async () => {
    prismaFake.problem.findUnique.mockImplementation(async () => null);
    expect(await setProblemCompletion(PROBLEM, true)).toEqual({
      ok: false,
      error: "not-found",
    });
    expect(prismaFake.$transaction).not.toHaveBeenCalled();
  });

  test("topics with problems cannot be marked as studied", async () => {
    expect(await setTopicStudied(TOPIC, true)).toEqual({
      ok: false,
      error: "not-allowed",
    });
    expect(prismaFake.$transaction).not.toHaveBeenCalled();
    expect(revalidatePathMock).not.toHaveBeenCalled();
  });

  test("reading topics can be marked as studied", async () => {
    expect(await setTopicStudied(READING, true)).toEqual({ ok: true });
    const [args] = prismaFake.userTopicProgress.upsert.mock.calls[0] ?? [];
    expect(args).toMatchObject({
      create: { userId: "user-1", topicId: READING, isCompleted: true },
    });
  });

  test("unexpected failures are generic and do not revalidate", async () => {
    prismaFake.$transaction.mockImplementationOnce(async () => {
      throw new Error("connection reset");
    });
    expect(await setProblemCompletion(PROBLEM, true)).toEqual({
      ok: false,
      error: "failed",
    });
    expect(revalidatePathMock).not.toHaveBeenCalled();
  });
});

describe("derived rows written in the transaction", () => {
  beforeEach(() => {
    authApi.getSession.mockImplementation(async () => signedInSession);
    seedFakeSheet();
  });

  test("completing the only problem completes topic and records subject/sheet state", async () => {
    // After the write, the snapshot read sees the problem as done.
    prismaFake.userProblemProgress.findMany.mockImplementation(async () => [
      { problemId: PROBLEM },
    ]);
    await setProblemCompletion(PROBLEM, true);

    const topicUpsert = prismaFake.userTopicProgress.upsert.mock.calls[0]?.[0];
    expect(topicUpsert).toMatchObject({
      update: { isCompleted: true },
    });
    // The reading topic is not studied, so subject and sheet stay incomplete.
    expect(
      prismaFake.userSubjectProgress.upsert.mock.calls[0]?.[0],
    ).toMatchObject({ update: { isCompleted: false, completedAt: null } });
    expect(
      prismaFake.userSheetProgress.upsert.mock.calls[0]?.[0],
    ).toMatchObject({ update: { isCompleted: false, completedAt: null } });
  });

  test("the user-controlled write happens before the recompute reads", async () => {
    const order: string[] = [];
    prismaFake.userProblemProgress.upsert.mockImplementation(async () => {
      order.push("write");
      return {};
    });
    prismaFake.sheet.findUnique.mockImplementation(async () => {
      order.push("read-tree");
      return {
        id: "sheet-1",
        subjects: [
          {
            id: "subject-1",
            topics: [
              { id: TOPIC, hasProblems: true, problems: [{ id: PROBLEM }] },
            ],
          },
        ],
      };
    });
    await setProblemCompletion(PROBLEM, false);
    expect(order).toEqual(["write", "read-tree"]);
    expect(prismaFake.$executeRaw).toHaveBeenCalledTimes(1);
  });
});
