"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { BookmarkError, setBookmark } from "./bookmarks";
import { getSession } from "./session";

export type BookmarkActionResult =
  | { ok: true; saved: boolean }
  | {
      ok: false;
      error: "unauthenticated" | "invalid" | "not-found" | "failed";
    };

// Exactly one target per request: a kind plus one id.
const inputSchema = z.object({
  kind: z.enum(["problem", "topic"]),
  id: z.uuid(),
  saved: z.boolean(),
});

/** Save or un-save a problem or topic for the signed-in user. */
export async function setBookmarkAction(
  kind: unknown,
  id: unknown,
  saved: unknown,
): Promise<BookmarkActionResult> {
  // The user id always comes from the validated session, never from the client.
  const session = await getSession();
  if (!session) return { ok: false, error: "unauthenticated" };

  const parsed = inputSchema.safeParse({ kind, id, saved });
  if (!parsed.success) return { ok: false, error: "invalid" };

  try {
    const result = await setBookmark(
      session.user.id,
      { kind: parsed.data.kind, id: parsed.data.id },
      parsed.data.saved,
    );
    revalidatePath("/", "layout");
    return { ok: true, saved: result.saved };
  } catch (error) {
    if (error instanceof BookmarkError) return { ok: false, error: error.code };
    console.error("[bookmarks] update failed", error);
    return { ok: false, error: "failed" };
  }
}
