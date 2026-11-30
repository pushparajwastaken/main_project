"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  applyProgressChange,
  ProgressError,
  type ProgressChange,
} from "./progress";
import { getSession } from "./session";

export type ProgressActionResult =
  | { ok: true }
  | {
      ok: false;
      error:
        | "unauthenticated"
        | "invalid"
        | "not-found"
        | "not-allowed"
        | "failed";
    };

const inputSchema = z.object({ id: z.uuid(), completed: z.boolean() });

async function run(
  input: { id: unknown; completed: unknown },
  toChange: (id: string, completed: boolean) => ProgressChange,
): Promise<ProgressActionResult> {
  // The user id always comes from the validated session, never from the client.
  const session = await getSession();
  if (!session) return { ok: false, error: "unauthenticated" };

  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };

  try {
    await applyProgressChange(
      session.user.id,
      toChange(parsed.data.id, parsed.data.completed),
    );
  } catch (error) {
    if (error instanceof ProgressError) return { ok: false, error: error.code };
    console.error("[progress] update failed", error);
    return { ok: false, error: "failed" };
  }

  // Sheet, dashboard and roadmap all show this progress.
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Check or uncheck a problem for the signed-in user. */
export async function setProblemCompletion(
  problemId: unknown,
  completed: unknown,
): Promise<ProgressActionResult> {
  return run({ id: problemId, completed }, (id, done) => ({
    kind: "problem",
    problemId: id,
    completed: done,
  }));
}

/** Mark a reading topic (no problems) as studied, or undo it. */
export async function setTopicStudied(
  topicId: unknown,
  studied: unknown,
): Promise<ProgressActionResult> {
  return run({ id: topicId, completed: studied }, (id, done) => ({
    kind: "topic",
    topicId: id,
    completed: done,
  }));
}
