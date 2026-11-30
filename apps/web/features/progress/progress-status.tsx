import { cn } from "@repo/ui/lib/utils";
import { CheckCircle2Icon } from "lucide-react";
import type { ProgressCount } from "../../lib/progress";

/** "Completed" with a check, or "3/5" — mono metadata style. */
export function ProgressStatus({
  progress,
  className,
}: {
  progress: ProgressCount;
  className?: string;
}) {
  if (progress.isComplete) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 font-mono text-xs text-success",
          className,
        )}
      >
        <CheckCircle2Icon aria-hidden className="size-3.5" />
        Completed
      </span>
    );
  }
  return (
    <span
      className={cn(
        "font-mono text-xs tabular-nums",
        progress.done > 0 ? "text-foreground" : "text-muted-foreground",
        className,
      )}
    >
      {progress.done}/{progress.total}
      <span className="sr-only"> done</span>
    </span>
  );
}
