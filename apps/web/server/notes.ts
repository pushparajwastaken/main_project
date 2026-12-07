import "server-only";
import { Prisma, prisma } from "@repo/db";
import {
  NOTE_MAX_LENGTH,
  normalizeNote,
  noteLength,
  notePreview,
} from "../lib/notes";
import {
  topicContext,
  topicContextSelect,
  type TopicContext,
} from "./topic-context";

// A user's private notes on problems: plain text, at most one per (user,
// problem). Every function takes the user id from the caller, which must be
// the server-validated session user (see note-actions.ts) — never a
// client-supplied id — and every query is scoped by it, so one user can never
// read or change another user's notes.
//
// Notes are independent of bookmarks and progress: nothing here reads or
// writes the Bookmark or User*Progress tables, and deleting a bookmark leaves
// the note alone.

export class NoteError extends Error {
  constructor(readonly code: "not-found" | "too-long") {
    super(code);
  }
}

export type Note = { content: string; updatedAt: Date };

const noteSelect = { content: true, updatedAt: true } as const;

function isKnownError(error: unknown, code: string): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError && error.code === code
  );
}

/** The user's note on one problem, or null. */
export async function getNote(
  userId: string,
  problemId: string,
): Promise<Note | null> {
  return prisma.problemNote.findUnique({
    where: { userId_problemId: { userId, problemId } },
    select: noteSelect,
  });
}

/**
 * Creates or replaces the user's note on a problem and returns it. The text is
 * normalised first (see `normalizeNote`); saving an empty note deletes it and
 * returns null. Saving the text already stored writes nothing (the "last
 * updated" time stays). Concurrent first saves keep one row: the loser of the
 * insert race retries as an update.
 */
export async function saveNote(
  userId: string,
  problemId: string,
  text: string,
): Promise<Note | null> {
  const content = normalizeNote(text);
  if (content === "") {
    await deleteNote(userId, problemId);
    return null;
  }
  if (noteLength(content) > NOTE_MAX_LENGTH) throw new NoteError("too-long");

  const where = { userId_problemId: { userId, problemId } };
  const [problem, existing] = await Promise.all([
    prisma.problem.findUnique({
      where: { id: problemId },
      select: { id: true },
    }),
    prisma.problemNote.findUnique({ where, select: noteSelect }),
  ]);
  if (!problem) throw new NoteError("not-found");
  if (existing?.content === content) return existing;

  try {
    return await prisma.problemNote.upsert({
      where,
      create: { userId, problemId, content },
      update: { content },
      select: noteSelect,
    });
  } catch (error) {
    if (isKnownError(error, "P2002")) {
      return prisma.problemNote.update({
        where,
        data: { content },
        select: noteSelect,
      });
    }
    // The problem was deleted between the check and the write.
    if (isKnownError(error, "P2003")) throw new NoteError("not-found");
    throw error;
  }
}

/** Deletes the user's note on a problem. Deleting a missing note is a no-op. */
export async function deleteNote(
  userId: string,
  problemId: string,
): Promise<{ deleted: boolean }> {
  // Scoped by userId, so a user can only ever delete their own notes.
  const { count } = await prisma.problemNote.deleteMany({
    where: { userId, problemId },
  });
  return { deleted: count > 0 };
}

/** Problems in one sheet the user has a note on (for the row indicators). */
export async function getNotedProblemIdsForSheet(
  userId: string,
  sheetId: string,
): Promise<ReadonlySet<string>> {
  const rows = await prisma.problemNote.findMany({
    where: { userId, problem: { topic: { subject: { sheetId } } } },
    select: { problemId: true },
  });
  return new Set(rows.map((row) => row.problemId));
}

export type SavedNote = TopicContext & {
  id: string;
  content: string;
  /** A one-line excerpt of `content`. */
  preview: string;
  createdAt: Date;
  updatedAt: Date;
  problem: {
    id: string;
    title: string;
    link: string | null;
    difficulty: "EASY" | "MEDIUM" | "HARD" | null;
  };
};

/** All of the user's notes, most recently updated first. */
export async function listNotes(userId: string): Promise<SavedNote[]> {
  const rows = await prisma.problemNote.findMany({
    where: { userId },
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    select: {
      id: true,
      content: true,
      createdAt: true,
      updatedAt: true,
      problem: {
        select: {
          id: true,
          title: true,
          link: true,
          difficulty: true,
          topic: { select: topicContextSelect },
        },
      },
    },
  });
  return rows.map(({ problem: { topic, ...problem }, ...note }) => ({
    ...note,
    preview: notePreview(note.content),
    problem,
    ...topicContext(topic),
  }));
}
