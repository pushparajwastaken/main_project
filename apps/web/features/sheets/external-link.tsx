import { cn } from "@repo/ui/lib/utils";
import { ArrowUpRightIcon } from "lucide-react";

/** Link to another site: new tab, no referrer/opener, announced to screen readers. */
export function ExternalLink({
  href,
  children,
  className,
}: {
  href: string;
  children: string;
  className?: string;
}) {
  // Keep the arrow glued to the last word so it never wraps onto its own line.
  const splitAt = children.trimEnd().lastIndexOf(" ") + 1;
  const head = children.slice(0, splitAt);
  const lastWord = children.slice(splitAt).trimEnd();

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "group/link min-w-0 rounded-sm break-words underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
    >
      {head}
      <span className="whitespace-nowrap">
        {lastWord}
        <ArrowUpRightIcon
          aria-hidden
          className="ml-1 inline size-3.5 align-[-2px] text-muted-foreground transition-transform duration-150 ease-out group-hover/link:translate-x-px group-hover/link:-translate-y-px motion-reduce:transition-none"
        />
      </span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
