import type { Difficulty } from "@repo/db";
import { badgeVariants } from "@repo/ui/components/badge";
import { cn } from "@repo/ui/lib/utils";

const STYLES: Record<Difficulty, { label: string; className: string }> = {
  EASY: {
    label: "Easy",
    className: "border-success/30 bg-success/10 text-success",
  },
  MEDIUM: {
    label: "Medium",
    className: "border-warning/30 bg-warning/10 text-warning",
  },
  HARD: {
    label: "Hard",
    className: "border-destructive/30 bg-destructive/10 text-destructive",
  },
};

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  const { label, className } = STYLES[difficulty];
  return (
    <span
      className={cn(
        badgeVariants({ variant: "outline" }),
        "w-16 font-mono text-[11px] tracking-tight",
        className,
      )}
    >
      {label}
    </span>
  );
}
