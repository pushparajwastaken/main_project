"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { deleteNote, getNote, NoteError, saveNote, type Note } from "./notes";
import { getSession } from "./session";

type Failure<E extends string> = { ok: false; error: E };

export type NoteErrorCode =
  | "unauthenticated"
  | "invalid"
  | "not-found"
  | "too-long"
  | "failed";

export type GetNoteResult =
  | { ok: true; note: Note | null }
  | Failure<"unauthenticated" | "invalid" | "failed">;
export type SaveNoteResult =
  | { ok: true; note: Note | null }
  | Failure<NoteErrorCode>;
export type DeleteNoteResult =
  | { ok: true }
  | Failure<"unauthenticated" | "invalid" | "failed">;

const problemIdSchema = z.uuid();
// A coarse cap on the raw payload; the real limit (2,000 characters after
// normalising) is enforced by saveNote, and by the database.
const saveSchema = z.object({
  problemId: problemIdSchema,
  content: z.string().max(20_000),
});

// In every action the user id comes from the validated session, never from the
// client; the client only names the problem. The session lookup sits inside
// the try too: it reads the database, and an action should report "failed"
// rather than throw when the database is down.

/** The signed-in user's note on a problem (null when there is none). */
export async function getNoteAction(
  problemId: unknown,
): Promise<GetNoteResult> {
  try {
    const session = await getSession();
    if (!session) return { ok: false, error: "unauthenticated" };
    const parsed = problemIdSchema.safeParse(problemId);
    if (!parsed.success) return { ok: false, error: "invalid" };

    return { ok: true, note: await getNote(session.user.id, parsed.data) };
  } catch (error) {
    console.error("[notes] read failed", error);
    return { ok: false, error: "failed" };
  }
}

/** Creates or updates the note; empty content deletes it (note: null). */
export async function saveNoteAction(
  problemId: unknown,
  content: unknown,
): Promise<SaveNoteResult> {
  try {
    const session = await getSession();
    if (!session) return { ok: false, error: "unauthenticated" };
    const parsed = saveSchema.safeParse({ problemId, content });
    if (!parsed.success) {
      const tooLong = parsed.error.issues.some(
        (issue) => issue.path[0] === "content" && issue.code === "too_big",
      );
      return { ok: false, error: tooLong ? "too-long" : "invalid" };
    }

    const note = await saveNote(
      session.user.id,
      parsed.data.problemId,
      parsed.data.content,
    );
    revalidatePath("/", "layout");
    return { ok: true, note };
  } catch (error) {
    if (error instanceof NoteError) return { ok: false, error: error.code };
    console.error("[notes] save failed", error);
    return { ok: false, error: "failed" };
  }
}

/** Deletes the note. Deleting a note that doesn't exist succeeds. */
export async function deleteNoteAction(
  problemId: unknown,
): Promise<DeleteNoteResult> {
  try {
    const session = await getSession();
    if (!session) return { ok: false, error: "unauthenticated" };
    const parsed = problemIdSchema.safeParse(problemId);
    if (!parsed.success) return { ok: false, error: "invalid" };

    await deleteNote(session.user.id, parsed.data);
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    console.error("[notes] delete failed", error);
    return { ok: false, error: "failed" };
  }
}
