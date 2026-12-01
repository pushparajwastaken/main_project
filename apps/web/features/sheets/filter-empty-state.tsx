import { buttonVariants } from "@repo/ui/components/button";
import { SearchXIcon } from "lucide-react";
import Link from "next/link";

/**
 * Shown when filters match no problems. "search": the search text itself
 * matches nothing on this sheet. "filters": the text (if any) matches, but the
 * other filters exclude every result.
 */
export function FilterEmptyState({
  reason,
  query,
  clearAllHref,
  clearSearchHref,
}: {
  reason: "search" | "filters";
  query: string;
  clearAllHref: string;
  clearSearchHref: string;
}) {
  return (
    <div
      role="status"
      className="grid justify-items-center gap-3 rounded-xl border border-dashed px-6 py-12 text-center"
    >
      <SearchXIcon aria-hidden className="size-6 text-muted-foreground" />
      {reason === "search" ? (
        <>
          <p className="type-heading-sm">No problems match “{query}”</p>
          <p className="max-w-sm type-body-sm text-muted-foreground">
            Search looks at problem titles across every subject. Check the
            spelling or try fewer words.
          </p>
        </>
      ) : (
        <>
          <p className="type-heading-sm">No problems match these filters</p>
          <p className="max-w-sm type-body-sm text-muted-foreground">
            Try removing a filter to see more problems.
          </p>
        </>
      )}
      <div className="flex flex-wrap justify-center gap-2 pt-1">
        {reason === "search" ? (
          <Link
            href={clearSearchHref}
            scroll={false}
            className={buttonVariants({ variant: "outline" })}
          >
            Clear search
          </Link>
        ) : null}
        {/* With only a search active, "clear all" would repeat "clear search". */}
        {reason === "search" && clearAllHref === clearSearchHref ? null : (
          <Link
            href={clearAllHref}
            scroll={false}
            className={buttonVariants({ variant: "outline" })}
          >
            Clear all filters
          </Link>
        )}
      </div>
    </div>
  );
}
