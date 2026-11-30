import { cn } from "@repo/ui/lib/utils";
import { CheckCircle2Icon } from "lucide-react";
import type { ProgressState, TopicProgress } from "../../lib/progress";
import type { RoadmapTopic } from "../../lib/roadmap-graph";
import { problemLabel } from "./topic-meta";

export type TopicProgressMap = ReadonlyMap<string, TopicProgress>;

/** Border treatment per state (paired with text, never colour alone). */
export const STATE_BORDER: Record<ProgressState, string> = {
  "not-started": "",
  "in-progress": "border-warning/60",
  completed: "border-success/60 bg-success/5",
};

export function stateLabel(progress: TopicProgress | undefined): string {
  if (!progress) return "";
  if (progress.state === "completed") return "Completed";
  if (progress.state === "in-progress")
    return `In progress, ${progress.done} of ${progress.total} done`;
  return "Not started";
}

/** Bottom line of a roadmap topic: its size, or the viewer's progress on it. */
export function TopicStateLine({
  topic,
  progress,
  className,
}: {
  topic: RoadmapTopic;
  progress: TopicProgress | undefined;
  className?: string;
}) {
  const base = cn("font-mono text-[11px]", className);
  if (progress?.state === "completed") {
    return (
      // aria-hidden: the node's screen-reader text already states this.
      <span
        aria-hidden
        className={cn(base, "inline-flex items-center gap-1 text-success")}
      >
        <CheckCircle2Icon aria-hidden className="size-3" />
        Completed
      </span>
    );
  }
  if (progress?.state === "in-progress") {
    return (
      <span
        aria-hidden
        className={cn(base, "inline-flex items-center gap-1.5 text-foreground")}
      >
        <span aria-hidden className="size-1.5 rounded-full bg-warning" />
        {progress.done}/{progress.total} done
      </span>
    );
  }
  return (
    <span className={cn(base, "text-muted-foreground")}>
      {problemLabel(topic)}
    </span>
  );
}

/** Legend entries for the three states (signed-in only). */
export function StateLegend() {
  return (
    <>
      <span className="flex items-center gap-2">
        <span
          aria-hidden
          className="inline-block h-3.5 w-6 rounded-sm border bg-background"
        />
        Not started
      </span>
      <span className="flex items-center gap-2">
        <span
          aria-hidden
          className="inline-block h-3.5 w-6 rounded-sm border border-warning/60 bg-background"
        />
        In progress
      </span>
      <span className="flex items-center gap-2">
        <span
          aria-hidden
          className="inline-block h-3.5 w-6 rounded-sm border border-success/60 bg-success/5"
        />
        Completed
      </span>
    </>
  );
}
