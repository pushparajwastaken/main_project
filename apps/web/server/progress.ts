import "server-only";
import { prisma, type Prisma } from "@repo/db";
import {
  computeSheetProgress,
  computeTopicProgress,
  nextCompletedAt,
  percentOf,
  toSheetTree,
  type ProgressCount,
  type ProgressSnapshot,
  type SheetProgress,
  type TopicProgress,
} from "../lib/progress";

// Per-user progress. Every function takes the user id from the caller, which
// must be the server-validated session user (see progress-actions.ts) — never
// a client-supplied id.

type Db = Prisma.TransactionClient;

export class ProgressError extends Error {
  constructor(readonly code: "not-found" | "not-allowed") {
    super(code);
  }
}

// ─── Reads ───────────────────────────────────────────────────────────────────

const sheetTreeSelect = {
  id: true,
  subjects: {
    select: {
      id: true,
      topics: {
        select: {
          id: true,
          hasProblems: true,
          problems: { select: { id: true } },
        },
      },
    },
  },
} satisfies Prisma.SheetSelect;

type Scope = { sheetIds?: string[]; topicIds?: string[] };

/** The user's own completion records, optionally limited to some content. */
async function loadSnapshot(
  db: Db,
  userId: string,
  scope: Scope = {},
): Promise<ProgressSnapshot> {
  const topicWhere: Prisma.TopicWhereInput = {
    ...(scope.sheetIds ? { subject: { sheetId: { in: scope.sheetIds } } } : {}),
    ...(scope.topicIds ? { id: { in: scope.topicIds } } : {}),
  };
  // Sequential on purpose: inside a transaction these share one connection.
  const problems = await db.userProblemProgress.findMany({
    where: { userId, isCompleted: true, problem: { topic: topicWhere } },
    select: { problemId: true },
  });
  // Only reading topics are user-controlled; rows for topics with problems are
  // derived and must never feed back into the calculation.
  const topics = await db.userTopicProgress.findMany({
    where: {
      userId,
      isCompleted: true,
      topic: { ...topicWhere, hasProblems: false },
    },
    select: { topicId: true },
  });
  return {
    completedProblemIds: new Set(problems.map((p) => p.problemId)),
    studiedTopicIds: new Set(topics.map((t) => t.topicId)),
  };
}

export type SheetViewerProgress = {
  progress: SheetProgress;
  /** The user's own ticks, for rendering each checkbox. */
  snapshot: ProgressSnapshot;
};

/** Progress for one already-loaded sheet (the sheet page). */
export async function getSheetProgressForUser(
  userId: string,
  sheet: Parameters<typeof toSheetTree>[0],
): Promise<SheetViewerProgress> {
  const snapshot = await loadSnapshot(prisma, userId, { sheetIds: [sheet.id] });
  return {
    progress: computeSheetProgress(toSheetTree(sheet), snapshot),
    snapshot,
  };
}

/** Progress per topic id (the roadmap). Unknown ids are simply absent. */
export async function getTopicProgressForUser(
  userId: string,
  topicIds: string[],
): Promise<Map<string, TopicProgress>> {
  if (topicIds.length === 0) return new Map();
  const [topics, snapshot] = await Promise.all([
    prisma.topic.findMany({
      where: { id: { in: topicIds } },
      select: {
        id: true,
        hasProblems: true,
        problems: { select: { id: true } },
      },
    }),
    loadSnapshot(prisma, userId, { topicIds }),
  ]);
  return new Map(
    topics.map((topic) => [
      topic.id,
      computeTopicProgress(
        {
          id: topic.id,
          hasProblems: topic.hasProblems,
          problemIds: topic.problems.map((p) => p.id),
        },
        snapshot,
      ),
    ]),
  );
}

export type DashboardProgress = {
  overall: ProgressCount;
  sheets: {
    slug: string;
    title: string;
    progress: SheetProgress;
  }[];
  recent: {
    completedAt: Date;
    problem: { id: string; title: string; link: string | null };
    topic: { slug: string; title: string; subjectSlug: string };
    sheet: { slug: string; title: string };
  }[];
};

export async function getDashboardProgress(
  userId: string,
  recentLimit = 5,
): Promise<DashboardProgress> {
  const [sheets, snapshot, recentRows] = await Promise.all([
    prisma.sheet.findMany({
      orderBy: [{ position: "asc" }, { id: "asc" }],
      select: { ...sheetTreeSelect, slug: true, title: true },
    }),
    loadSnapshot(prisma, userId),
    prisma.userProblemProgress.findMany({
      where: { userId, isCompleted: true, completedAt: { not: null } },
      orderBy: [{ completedAt: "desc" }, { id: "desc" }],
      take: recentLimit,
      select: {
        completedAt: true,
        problem: {
          select: {
            id: true,
            title: true,
            link: true,
            topic: {
              select: {
                slug: true,
                title: true,
                subject: {
                  select: {
                    slug: true,
                    sheet: { select: { slug: true, title: true } },
                  },
                },
              },
            },
          },
        },
      },
    }),
  ]);

  const perSheet = sheets.map((sheet) => ({
    slug: sheet.slug,
    title: sheet.title,
    progress: computeSheetProgress(toSheetTree(sheet), snapshot),
  }));
  const done = perSheet.reduce((sum, s) => sum + s.progress.done, 0);
  const total = perSheet.reduce((sum, s) => sum + s.progress.total, 0);
  const isComplete =
    perSheet.length > 0 &&
    perSheet.every((s) => s.progress.isComplete || s.progress.total === 0) &&
    total > 0;

  return {
    overall: {
      done,
      total,
      percent: percentOf(done, total),
      isComplete,
      state: isComplete
        ? "completed"
        : done > 0
          ? "in-progress"
          : "not-started",
    },
    sheets: perSheet,
    recent: recentRows.flatMap(({ completedAt, problem }) =>
      completedAt
        ? [
            {
              completedAt,
              problem: {
                id: problem.id,
                title: problem.title,
                link: problem.link,
              },
              topic: {
                slug: problem.topic.slug,
                title: problem.topic.title,
                subjectSlug: problem.topic.subject.slug,
              },
              sheet: problem.topic.subject.sheet,
            },
          ]
        : [],
    ),
  };
}

// ─── Writes ──────────────────────────────────────────────────────────────────

export type ProgressChange =
  | { kind: "problem"; problemId: string; completed: boolean }
  | { kind: "topic"; topicId: string; completed: boolean };

export type ProgressChangeResult = {
  topic: TopicProgress;
  subjectComplete: boolean;
  sheetComplete: boolean;
};

/**
 * Serialises progress writes for one (user, sheet) until the transaction ends.
 * Without it, two concurrent toggles could each recompute subject/sheet state
 * from a snapshot that misses the other's write (lost update). The key is
 * passed as a bind parameter, never interpolated into SQL.
 */
async function lockUserSheet(tx: Db, userId: string, sheetId: string) {
  const key = `progress:${userId}:${sheetId}`;
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${key}, 0))`;
}

/**
 * Applies one user-controlled change and recomputes the derived topic, subject
 * and sheet rows above it in the same transaction. Idempotent: repeating a
 * change leaves the same rows (and original completedAt) behind.
 */
export async function applyProgressChange(
  userId: string,
  change: ProgressChange,
  options: {
    now?: Date;
    /** Test seam: runs inside the transaction right after the user's record is written. */
    afterSourceWrite?: (tx: Db) => Promise<void>;
  } = {},
): Promise<ProgressChangeResult> {
  const now = options.now ?? new Date();
  const topicSelect = {
    id: true,
    hasProblems: true,
    subjectId: true,
    subject: { select: { sheetId: true } },
  } as const;
  const topic =
    change.kind === "problem"
      ? (
          await prisma.problem.findUnique({
            where: { id: change.problemId },
            select: { topic: { select: topicSelect } },
          })
        )?.topic
      : await prisma.topic.findUnique({
          where: { id: change.topicId },
          select: topicSelect,
        });
  if (!topic) throw new ProgressError("not-found");
  // Topics with problems are derived; they cannot be ticked directly.
  if (change.kind === "topic" && topic.hasProblems) {
    throw new ProgressError("not-allowed");
  }
  const sheetId = topic.subject.sheetId;

  return prisma.$transaction(async (tx) => {
    await lockUserSheet(tx, userId, sheetId);

    // 1. The user-controlled record.
    if (change.kind === "problem") {
      const where = {
        userId_problemId: { userId, problemId: change.problemId },
      };
      const existing = await tx.userProblemProgress.findUnique({ where });
      const data = {
        isCompleted: change.completed,
        completedAt: nextCompletedAt(existing, change.completed, now),
      };
      await tx.userProblemProgress.upsert({
        where,
        create: { userId, problemId: change.problemId, ...data },
        update: data,
      });
    } else {
      await upsertTopicRow(tx, userId, topic.id, change.completed, now);
    }
    await options.afterSourceWrite?.(tx);

    // 2. Recompute from source records (not from previously derived rows).
    const sheet = await tx.sheet.findUnique({
      where: { id: sheetId },
      select: sheetTreeSelect,
    });
    if (!sheet) throw new ProgressError("not-found");
    const snapshot = await loadSnapshot(tx, userId, { sheetIds: [sheetId] });
    const progress = computeSheetProgress(toSheetTree(sheet), snapshot);
    const topicProgress = progress.topics.get(topic.id);
    const subjectProgress = progress.subjects.get(topic.subjectId);
    if (!topicProgress || !subjectProgress)
      throw new ProgressError("not-found");

    // 3. Derived rows for the affected chain: topic (if derived) → subject → sheet.
    if (topic.hasProblems) {
      await upsertTopicRow(tx, userId, topic.id, topicProgress.isComplete, now);
    }
    const subjectWhere = {
      userId_subjectId: { userId, subjectId: topic.subjectId },
    };
    const subjectRow = await tx.userSubjectProgress.findUnique({
      where: subjectWhere,
    });
    const subjectData = {
      isCompleted: subjectProgress.isComplete,
      completedAt: nextCompletedAt(subjectRow, subjectProgress.isComplete, now),
    };
    await tx.userSubjectProgress.upsert({
      where: subjectWhere,
      create: { userId, subjectId: topic.subjectId, ...subjectData },
      update: subjectData,
    });

    const sheetWhere = { userId_sheetId: { userId, sheetId } };
    const sheetRow = await tx.userSheetProgress.findUnique({
      where: sheetWhere,
    });
    const sheetData = {
      isCompleted: progress.isComplete,
      completedAt: nextCompletedAt(sheetRow, progress.isComplete, now),
    };
    await tx.userSheetProgress.upsert({
      where: sheetWhere,
      create: { userId, sheetId, ...sheetData },
      update: sheetData,
    });

    return {
      topic: topicProgress,
      subjectComplete: subjectProgress.isComplete,
      sheetComplete: progress.isComplete,
    };
  });
}

async function upsertTopicRow(
  tx: Db,
  userId: string,
  topicId: string,
  isCompleted: boolean,
  now: Date,
) {
  const where = { userId_topicId: { userId, topicId } };
  const existing = await tx.userTopicProgress.findUnique({ where });
  const data = {
    isCompleted,
    completedAt: nextCompletedAt(existing, isCompleted, now),
  };
  await tx.userTopicProgress.upsert({
    where,
    create: { userId, topicId, ...data },
    update: data,
  });
}
