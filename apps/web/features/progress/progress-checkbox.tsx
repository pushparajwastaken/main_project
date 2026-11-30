"use client";

import { Checkbox } from "@repo/ui/components/checkbox";
import { toast } from "@repo/ui/components/sonner";
import { cn } from "@repo/ui/lib/utils";
import { useOptimistic, useTransition } from "react";
import {
  setProblemCompletion,
  setTopicStudied,
  type ProgressActionResult,
} from "../../server/progress-actions";

type ErrorCode = Extract<ProgressActionResult, { ok: false }>["error"];

const MESSAGES: Record<ErrorCode, string> = {
  unauthenticated: "Your session has ended. Sign in again to save progress.",
  invalid: "That update wasn't valid. Refresh the page and try again.",
  "not-found": "This item no longer exists. Refresh the page.",
  "not-allowed": "This topic is completed through its problems.",
  failed: "Couldn't save your progress. Please try again.",
};

/**
 * Checkbox for a user-controlled progress record (a problem, or a reading
 * topic). Flips immediately; the server action persists it and refreshes the
 * derived topic/subject/sheet progress. On failure the box reverts and a toast
 * explains why.
 */
export function ProgressCheckbox({
  kind,
  id,
  checked,
  label,
  className,
}: {
  kind: "problem" | "topic";
  id: string;
  checked: boolean;
  /** Accessible name, e.g. "Two Sum done". */
  label?: string;
  className?: string;
}) {
  const [optimistic, setOptimistic] = useOptimistic(checked);
  const [, startTransition] = useTransition();

  return (
    <Checkbox
      checked={optimistic}
      aria-label={label}
      className={cn("size-[18px]", className)}
      onCheckedChange={(next) =>
        startTransition(async () => {
          setOptimistic(next);
          const action =
            kind === "problem" ? setProblemCompletion : setTopicStudied;
          const result = await action(id, next);
          if (!result.ok) toast.error(MESSAGES[result.error]);
        })
      }
    />
  );
}
