import { cn } from "@repo/ui/lib/utils";

/**
 * Thin progress bar. Animates with transform (compositor-only) rather than
 * width, and stays still for reduced-motion users.
 */
export function ProgressMeter({
  percent,
  label,
  complete = false,
  className,
}: {
  percent: number;
  label: string;
  complete?: boolean;
  className?: string;
}) {
  const value = Math.max(0, Math.min(100, percent));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className={cn("h-1.5 overflow-hidden rounded-full bg-muted", className)}
    >
      <div
        className={cn(
          "h-full w-full origin-left rounded-full transition-transform duration-300 ease-out motion-reduce:transition-none",
          complete ? "bg-success" : "bg-foreground",
        )}
        style={{ transform: `scaleX(${value / 100})` }}
      />
    </div>
  );
}
