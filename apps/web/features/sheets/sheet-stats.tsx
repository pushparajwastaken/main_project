import { cn } from "@repo/ui/lib/utils";
import type { SheetStats as Stats } from "../../lib/sheet-stats";

function plural(count: number, noun: string) {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

/** "9 subjects · 21 topics · 74 problems" in the mono metadata style. */
export function SheetStats({
  stats,
  className,
}: {
  stats: Partial<Stats>;
  className?: string;
}) {
  const parts = [
    stats.subjects !== undefined && plural(stats.subjects, "subject"),
    stats.topics !== undefined && plural(stats.topics, "topic"),
    stats.problems ? plural(stats.problems, "problem") : null,
  ].filter((part): part is string => Boolean(part));

  return (
    <p
      className={cn(
        "font-mono text-xs tracking-tight text-muted-foreground",
        className,
      )}
    >
      {parts.join(" · ")}
    </p>
  );
}
