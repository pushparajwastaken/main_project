"use client";

import { Button } from "@repo/ui/components/button";
import { toast } from "@repo/ui/components/sonner";
import { Trash2Icon } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import { deleteNoteAction } from "../../server/note-actions";

const MESSAGES = {
  unauthenticated: "Your session has ended. Sign in again to delete notes.",
  invalid: "That note couldn't be deleted. Refresh the page and try again.",
  failed: "Couldn't delete your note. Please try again.",
} as const;

/** Delete with an inline confirmation step (no dialog). */
export function NoteDeleteButton({
  problemId,
  problemTitle,
}: {
  problemId: string;
  problemTitle: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();
  const deleteRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const mounted = useRef(false);

  // Keep focus on the control as it swaps between its two states.
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    (confirming ? confirmRef : deleteRef).current?.focus();
  }, [confirming]);

  if (!confirming) {
    return (
      <Button
        ref={deleteRef}
        type="button"
        variant="ghost"
        size="sm"
        aria-label={`Delete note on ${problemTitle}`}
        className="text-destructive hover:text-destructive"
        onClick={() => setConfirming(true)}
      >
        <Trash2Icon aria-hidden />
        Delete
      </Button>
    );
  }

  return (
    <span
      role="group"
      aria-label={`Delete note on ${problemTitle}?`}
      className="flex items-center gap-1"
    >
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={pending}
        onClick={() => setConfirming(false)}
      >
        Cancel
      </Button>
      <Button
        ref={confirmRef}
        type="button"
        variant="destructive"
        size="sm"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            // A thrown call (offline, server down) must not reach the error
            // boundary: report it like any other failed delete.
            const result = await deleteNoteAction(problemId).catch(
              () => ({ ok: false, error: "failed" }) as const,
            );
            if (result.ok) {
              toast.success("Note deleted");
            } else {
              toast.error(MESSAGES[result.error]);
              setConfirming(false);
            }
          })
        }
      >
        {pending ? "Deleting…" : "Delete note"}
      </Button>
    </span>
  );
}
