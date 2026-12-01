import "server-only";
import { Prisma, prisma } from "@repo/db";
import { sheetTopicHref } from "../lib/sheet-navigation";

// A user's saved problems and topics. Every function takes the user id from
// the caller, which must be the server-validated session user (see
// bookmark-actions.ts) — never a client-supplied id.
//
// Bookmarks are independent of progress: nothing here reads or writes the
// User*Progress tables.

export type BookmarkTarget =
  | { kind: "problem"; id: string }
  | { kind: "topic"; id: string };

export class BookmarkError extends Error {
  constructor(readonly code: "not-found") {
    super(code);
  }
}

/** Unique-key filter for one (user, target) bookmark. */
function targetWhere(userId: string, target: BookmarkTarget) {
  return target.kind === "problem"
    ? { userId, problemId: target.id }
    : { userId, topicId: target.id };
}

async function targetExists(target: BookmarkTarget): Promise<boolean> {
  const found =
    target.kind === "problem"
      ? await prisma.problem.findUnique({
          where: { id: target.id },
          select: { id: true },
        })
      : await prisma.topic.findUnique({
          where: { id: target.id },
          select: { id: true },
        });
  return found !== null;
}

function isUniqueViolation(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

/**
 * Saves (`saved = true`) or removes a bookmark. Idempotent: saving twice keeps
 * one row (a concurrent duplicate hits the unique index and is treated as
 * success); removing a missing bookmark is a no-op. Unknown targets are
 * rejected when saving.
 */
export async function setBookmark(
  userId: string,
  target: BookmarkTarget,
  saved: boolean,
): Promise<{ saved: boolean }> {
  const where = targetWhere(userId, target);

  if (!saved) {
    // Scoped by userId, so a user can only ever remove their own bookmarks.
    await prisma.bookmark.deleteMany({ where });
    return { saved: false };
  }

  if (!(await targetExists(target))) throw new BookmarkError("not-found");
  const existing = await prisma.bookmark.findFirst({
    where,
    select: { id: true },
  });
  if (existing) return { saved: true };
  try {
    await prisma.bookmark.create({ data: where });
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
  }
  return { saved: true };
}

export type SavedIds = {
  problemIds: ReadonlySet<string>;
  topicIds: ReadonlySet<string>;
};

/** The user's bookmarks within one sheet (for the sheet page toggles). */
export async function getSavedIdsForSheet(
  userId: string,
  sheetId: string,
): Promise<SavedIds> {
  const rows = await prisma.bookmark.findMany({
    where: {
      userId,
      OR: [
        { problem: { topic: { subject: { sheetId } } } },
        { topic: { subject: { sheetId } } },
      ],
    },
    select: { problemId: true, topicId: true },
  });
  return {
    problemIds: new Set(
      rows.flatMap((r) => (r.problemId ? [r.problemId] : [])),
    ),
    topicIds: new Set(rows.flatMap((r) => (r.topicId ? [r.topicId] : []))),
  };
}

export async function countBookmarks(
  userId: string,
): Promise<{ problems: number; topics: number }> {
  const [problems, topics] = await Promise.all([
    prisma.bookmark.count({ where: { userId, problemId: { not: null } } }),
    prisma.bookmark.count({ where: { userId, topicId: { not: null } } }),
  ]);
  return { problems, topics };
}

type Context = {
  topic: { id: string; slug: string; title: string };
  subject: { slug: string; title: string };
  sheet: { slug: string; title: string };
  /** Back to the item on its sheet page (subject expanded, topic in view). */
  href: string;
};

export type SavedProblem = Context & {
  id: string;
  savedAt: Date;
  problem: {
    id: string;
    title: string;
    link: string | null;
    difficulty: "EASY" | "MEDIUM" | "HARD" | null;
  };
};
export type SavedTopic = Context & { id: string; savedAt: Date };

const contextSelect = {
  id: true,
  slug: true,
  title: true,
  subject: {
    select: {
      slug: true,
      title: true,
      sheet: { select: { slug: true, title: true } },
    },
  },
} as const;

function contextOf(topic: {
  id: string;
  slug: string;
  title: string;
  subject: {
    slug: string;
    title: string;
    sheet: { slug: string; title: string };
  };
}): Context {
  return {
    topic: { id: topic.id, slug: topic.slug, title: topic.title },
    subject: { slug: topic.subject.slug, title: topic.subject.title },
    sheet: topic.subject.sheet,
    href: sheetTopicHref(
      topic.subject.sheet.slug,
      topic.subject.slug,
      topic.slug,
    ),
  };
}

/** Everything the user has saved, newest first. */
export async function listBookmarks(
  userId: string,
): Promise<{ problems: SavedProblem[]; topics: SavedTopic[] }> {
  const rows = await prisma.bookmark.findMany({
    where: { userId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: {
      id: true,
      createdAt: true,
      problem: {
        select: {
          id: true,
          title: true,
          link: true,
          difficulty: true,
          topic: { select: contextSelect },
        },
      },
      topic: { select: contextSelect },
    },
  });

  const problems: SavedProblem[] = [];
  const topics: SavedTopic[] = [];
  for (const row of rows) {
    if (row.problem) {
      const { topic, ...problem } = row.problem;
      problems.push({
        id: row.id,
        savedAt: row.createdAt,
        problem,
        ...contextOf(topic),
      });
    } else if (row.topic) {
      topics.push({
        id: row.id,
        savedAt: row.createdAt,
        ...contextOf(row.topic),
      });
    }
  }
  return { problems, topics };
}
