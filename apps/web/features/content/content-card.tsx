import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

/** Card linking to a piece of public content (a sheet, a roadmap, ...). */
export function ContentCard({
  href,
  section,
  slug,
  title,
  description,
  meta,
}: {
  href: string;
  /** Path prefix shown in mono, e.g. "sheets" → "~/sheets/<slug>". */
  section: string;
  slug: string;
  title: string;
  description?: string | null;
  meta: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group/card flex h-full flex-col gap-4 rounded-xl border bg-card p-5 text-card-foreground outline-none transition-[border-color,transform] duration-150 ease-out hover:border-foreground/25 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.99] motion-reduce:transition-none motion-reduce:active:scale-100"
    >
      <p className="font-mono text-xs text-muted-foreground">
        ~/{section}/<span className="text-foreground">{slug}</span>
      </p>
      <div className="flex flex-1 flex-col gap-2">
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        {description ? (
          <p className="text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      <div className="flex items-center justify-between gap-4 border-t pt-4">
        {meta}
        <ArrowRightIcon
          aria-hidden
          className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 ease-out group-hover/card:translate-x-0.5 group-hover/card:text-foreground motion-reduce:transition-none"
        />
      </div>
    </Link>
  );
}
