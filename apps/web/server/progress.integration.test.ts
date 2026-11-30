// Integration tests for the transactional progress writes. They need a real,
// migrated and seeded Postgres, so they only run when RUN_DB_TESTS=1:
//
//   RUN_DB_TESTS=1 DATABASE_URL=... bun test server/progress.integration.test.ts
//
// Run this file on its own: the unit tests replace @repo/db with a fake.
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
const { applyProgressChange, ProgressError } = await import("./progress");

let userId = "";
let otherUserId = "";

type TopicRef = {
  id: string;
  slug: string;
  hasProblems: boolean;
  problems: { id: string }[];
};
let arrays: { id: string; sheetId: string; topics: TopicRef[] };
let coreCs: { id: string; subjects: { id: string; topics: TopicRef[] }[] };

async function findSubject(sheetSlug: string, subjectSlug: string) {
  const subject = await prisma.subject.findFirstOrThrow({
    where: { slug: subjectSlug, sheet: { slug: sheetSlug } },
    select: {
      id: true,
      sheetId: true,
      topics: {
        orderBy: [{ position: "asc" }, { id: "asc" }],
        select: {
          id: true,
          slug: true,
          hasProblems: true,
          problems: { select: { id: true } },
        },
      },
    },
  });
  return subject;
}

const problem = (problemId: string, completed = true) =>
  ({ kind: "problem", problemId, completed }) as const;
const studied = (topicId: string, completed = true) =>
  ({ kind: "topic", topicId, completed }) as const;

const row = {
  problem: (problemId: string, uid = userId) =>
    prisma.userProblemProgress.findUnique({
      where: { userId_problemId: { userId: uid, problemId } },
    }),
  topic: (topicId: string) =>
    prisma.userTopicProgress.findUnique({
      where: { userId_topicId: { userId, topicId } },
    }),
  subject: (subjectId: string) =>
    prisma.userSubjectProgress.findUnique({
      where: { userId_subjectId: { userId, subjectId } },
    }),
  sheet: (sheetId: string) =>
    prisma.userSheetProgress.findUnique({
      where: { userId_sheetId: { userId, sheetId } },
    }),
};

suite("progress writes (Postgres)", () => {
  beforeAll(async () => {
    const stamp = Date.now();
    const [user, other] = await Promise.all([
      prisma.user.create({
        data: {
          name: "Progress Test",
          email: `progress-${stamp}@example.test`,
        },
      }),
      prisma.user.create({
        data: {
          name: "Other User",
          email: `progress-other-${stamp}@example.test`,
        },
      }),
    ]);
    userId = user.id;
    otherUserId = other.id;
    arrays = await findSubject("dsa-placement-sheet", "arrays-and-hashing");
    const sheet = await prisma.sheet.findUniqueOrThrow({
      where: { slug: "core-cs-fundamentals" },
      select: {
        id: true,
        subjects: {
          select: {
            id: true,
            topics: {
              select: {
                id: true,
                slug: true,
                hasProblems: true,
                problems: { select: { id: true } },
              },
            },
          },
        },
      },
    });
    coreCs = sheet;
  });

  beforeEach(async () => {
    // Fresh slate for the test user; progress rows cascade-delete with users,
    // but deleting just the rows keeps the users for the whole suite.
    for (const uid of [userId, otherUserId]) {
      await prisma.userProblemProgress.deleteMany({ where: { userId: uid } });
      await prisma.userTopicProgress.deleteMany({ where: { userId: uid } });
      await prisma.userSubjectProgress.deleteMany({ where: { userId: uid } });
      await prisma.userSheetProgress.deleteMany({ where: { userId: uid } });
    }
  });

  afterAll(async () => {
    // Cascades remove all of their progress rows.
    await prisma.user.deleteMany({
      where: { id: { in: [userId, otherUserId] } },
    });
    await prisma.$disconnect();
  });

  const firstTopic = () => {
    const topic = arrays.topics[0];
    if (!topic || topic.problems.length < 2) throw new Error("seed changed");
    return topic;
  };
  const allArrayProblems = () =>
    arrays.topics.flatMap((t) => t.problems.map((p) => p.id));

  test("a topic with problems completes only when all its problems are done", async () => {
    const topic = firstTopic();
    const [first, ...rest] = topic.problems;
    if (!first) throw new Error("seed changed");

    const partial = await applyProgressChange(userId, problem(first.id));
    expect(partial.topic.state).toBe("in-progress");
    expect((await row.topic(topic.id))?.isCompleted).toBe(false);

    for (const p of rest) await applyProgressChange(userId, problem(p.id));
    const topicRow = await row.topic(topic.id);
    expect(topicRow?.isCompleted).toBe(true);
    expect(topicRow?.completedAt).toBeInstanceOf(Date);
    // The subject has other topics, so it is not complete yet.
    expect((await row.subject(arrays.id))?.isCompleted).toBe(false);
  });

  test("subject completes with all its topics; unchecking propagates to every parent", async () => {
    for (const id of allArrayProblems())
      await applyProgressChange(userId, problem(id));
    expect((await row.subject(arrays.id))?.isCompleted).toBe(true);
    expect((await row.sheet(arrays.sheetId))?.isCompleted).toBe(false); // other subjects remain

    const topic = firstTopic();
    const victim = topic.problems[0]?.id ?? "";
    const result = await applyProgressChange(userId, problem(victim, false));
    expect(result).toMatchObject({
      subjectComplete: false,
      sheetComplete: false,
    });
    expect(await row.problem(victim)).toMatchObject({
      isCompleted: false,
      completedAt: null,
    });
    expect(await row.topic(topic.id)).toMatchObject({
      isCompleted: false,
      completedAt: null,
    });
    expect(await row.subject(arrays.id)).toMatchObject({
      isCompleted: false,
      completedAt: null,
    });
  });

  test("a reading-only sheet completes when every topic is studied, and reverts", async () => {
    const topics = coreCs.subjects.flatMap((s) => s.topics);
    expect(topics.every((t) => !t.hasProblems)).toBe(true);
    for (const t of topics) await applyProgressChange(userId, studied(t.id));

    const sheetRow = await row.sheet(coreCs.id);
    expect(sheetRow?.isCompleted).toBe(true);
    for (const s of coreCs.subjects) {
      expect((await row.subject(s.id))?.isCompleted).toBe(true);
    }

    const last = topics.at(-1);
    if (!last) throw new Error("seed changed");
    await applyProgressChange(userId, studied(last.id, false));
    expect(await row.sheet(coreCs.id)).toMatchObject({
      isCompleted: false,
      completedAt: null,
    });
  });

  test("topics with problems cannot be marked as studied", async () => {
    const promise = applyProgressChange(userId, studied(firstTopic().id));
    await expect(promise).rejects.toBeInstanceOf(ProgressError);
    await expect(promise).rejects.toMatchObject({ code: "not-allowed" });
    expect(await row.topic(firstTopic().id)).toBeNull();
  });

  test("unknown ids are rejected without writing", async () => {
    const ghost = "00000000-0000-4000-8000-000000000000";
    await expect(
      applyProgressChange(userId, problem(ghost)),
    ).rejects.toMatchObject({
      code: "not-found",
    });
    expect(await prisma.userProblemProgress.count({ where: { userId } })).toBe(
      0,
    );
  });

  test("repeating a change is idempotent and keeps the original completedAt", async () => {
    const id = firstTopic().problems[0]?.id ?? "";
    const t1 = new Date("2026-11-01T10:00:00Z");
    const t2 = new Date("2026-11-02T10:00:00Z");
    await applyProgressChange(userId, problem(id), { now: t1 });
    await applyProgressChange(userId, problem(id), { now: t2 });
    expect(await prisma.userProblemProgress.count({ where: { userId } })).toBe(
      1,
    );
    expect((await row.problem(id))?.completedAt?.toISOString()).toBe(
      t1.toISOString(),
    );
  });

  test("a failure after the first write rolls back the whole change", async () => {
    const id = firstTopic().problems[0]?.id ?? "";
    await expect(
      applyProgressChange(userId, problem(id), {
        afterSourceWrite: async () => {
          throw new Error("boom");
        },
      }),
    ).rejects.toThrow("boom");
    expect(await row.problem(id)).toBeNull();
    expect(await row.subject(arrays.id)).toBeNull();
  });

  test("writes are scoped to the given user only", async () => {
    const id = firstTopic().problems[0]?.id ?? "";
    await applyProgressChange(otherUserId, problem(id));
    expect(await row.problem(id)).toBeNull();
    expect((await row.problem(id, otherUserId))?.isCompleted).toBe(true);
  });

  test("concurrent final toggles still complete the subject (no lost update)", async () => {
    // The final problem of two different topics: each concurrent transaction
    // completes a different topic, and the subject needs both.
    const lastTwo = arrays.topics
      .slice(0, 2)
      .map((t) => t.problems.at(-1)?.id)
      .filter((id): id is string => Boolean(id));
    expect(lastTwo).toHaveLength(2);
    const ids = allArrayProblems();
    const others = ids.filter((id) => !lastTwo.includes(id));

    for (let round = 0; round < 5; round++) {
      for (const id of others) await applyProgressChange(userId, problem(id));
      for (const id of lastTwo)
        await applyProgressChange(userId, problem(id, false));
      expect((await row.subject(arrays.id))?.isCompleted).toBe(false);

      await Promise.all(
        lastTwo.map((id) => applyProgressChange(userId, problem(id))),
      );
      expect((await row.subject(arrays.id))?.isCompleted).toBe(true);
    }
  });

  test("concurrent duplicate requests leave exactly one row", async () => {
    const id = firstTopic().problems[0]?.id ?? "";
    await Promise.all(
      Array.from({ length: 8 }, () => applyProgressChange(userId, problem(id))),
    );
    expect(
      await prisma.userProblemProgress.count({
        where: { userId, problemId: id },
      }),
    ).toBe(1);
  });
});
