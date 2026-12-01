"use client";

import { Button } from "@repo/ui/components/button";
import { toast } from "@repo/ui/components/sonner";
import { cn } from "@repo/ui/lib/utils";
import { BookmarkIcon } from "lucide-react";
import { useOptimistic, useTransition } from "react";
import {
  setBookmarkAction,
  type BookmarkActionResult,
} from "../../server/bookmark-actions";

type ErrorCode = Extract<BookmarkActionResult, { ok: false }>["error"];

const MESSAGES: Record<ErrorCode, string> = {
  unauthenticated: "Your session has ended. Sign in again to save items.",
  invalid: "That update wasn't valid. Refresh the page and try again.",
  "not-found": "This item no longer exists. Refresh the page.",
  failed: "Couldn't update your saved items. Please try again.",
};

/**
 * Save / un-save a problem or topic. Independent of progress: it never
 * changes completion state. Flips immediately; reverts with a toast on error.
 */
export function BookmarkToggle({
  kind,
  id,
  title,
  saved,
  className,
}: {
  kind: "problem" | "topic";
  id: string;
  /** Item title, for the accessible name. */
  title: string;
  saved: boolean;
  className?: string;
}) {
  const [optimistic, setOptimistic] = useOptimistic(saved);
  const [, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-pressed={optimistic}
      aria-label={optimistic ? `Remove ${title} from saved` : `Save ${title}`}
      title={optimistic ? "Saved" : "Save for later"}
      data-saved={optimistic || undefined}
      className={cn(
        "text-muted-foreground hover:text-foreground data-saved:text-foreground",
        className,
      )}
      onClick={() =>
        startTransition(async () => {
          const next = !optimistic;
          setOptimistic(next);
          const result = await setBookmarkAction(kind, id, next);
          if (!result.ok) toast.error(MESSAGES[result.error]);
        })
      }
    >
      <BookmarkIcon
        aria-hidden
        className={cn(
          "transition-[fill] duration-150 ease-out motion-reduce:transition-none",
          optimistic && "fill-current",
        )}
      />
    </Button>
  );
}
