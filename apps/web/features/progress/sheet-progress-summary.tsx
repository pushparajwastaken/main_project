import Link from "next/link";
import type { SheetProgress } from "../../lib/progress";
import { ProgressMeter } from "./progress-meter";

/** Sheet-level progress for signed-in users; a sign-in prompt otherwise. */
export function SheetProgressSummary({
  progress,
  signInHref,
}: {
  progress: SheetProgress | null;
  signInHref: string;
}) {
  if (!progress) {
    return (
      <p className="text-sm text-muted-foreground">
        <Link
          href={signInHref}
          className="text-foreground underline underline-offset-4"
        >
          Sign in
        </Link>{" "}
        to track your progress through this sheet.
      </p>
    );
  }

  return (
    <div className="grid max-w-md gap-2">
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-sm">
          <span className="font-mono text-2xl font-semibold tracking-tight tabular-nums">
            {progress.percent}%
          </span>{" "}
          <span className="text-muted-foreground">
            {progress.isComplete ? "complete" : "done"}
          </span>
        </p>
        <p className="font-mono text-xs text-muted-foreground tabular-nums">
          {progress.done} of {progress.total}
        </p>
      </div>
      <ProgressMeter
        percent={progress.percent}
        complete={progress.isComplete}
        label="Sheet progress"
        className="h-2"
      />
    </div>
  );
}
