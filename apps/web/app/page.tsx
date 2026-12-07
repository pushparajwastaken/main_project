import { buttonVariants } from "@repo/ui/components/button";
import { cn } from "@repo/ui/lib/utils";
import { ArrowUpRightIcon } from "lucide-react";
import Link from "next/link";
import { DEFAULT_SIGNED_IN_PATH, SIGN_UP_PATH } from "@/lib/auth-routes";
import { REPO_URL } from "@/lib/site";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-svh max-w-5xl flex-col justify-center gap-8 px-6 py-16">
      <div className="grid gap-5">
        <p className="type-eyebrow text-muted-foreground">
          Placement prep, structured
        </p>
        <h1 className="type-display-xl">PlacedIn</h1>
        <p className="max-w-xl type-body-lg text-muted-foreground">
          Learning sheets, roadmaps and progress tracking for campus placements:
          work through DSA and core CS in order, and see exactly where you
          stand.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link href="/sheets" className={buttonVariants({ size: "lg" })}>
          Browse sheets
        </Link>
        <Link
          href="/roadmaps"
          className={buttonVariants({ size: "lg", variant: "outline" })}
        >
          Roadmaps
        </Link>
        <Link
          href={SIGN_UP_PATH}
          className={buttonVariants({ size: "lg", variant: "outline" })}
        >
          Get started
        </Link>
        <Link
          href={DEFAULT_SIGNED_IN_PATH}
          className={buttonVariants({ size: "lg", variant: "ghost" })}
        >
          Dashboard
        </Link>
      </div>
      <section
        aria-labelledby="contribute-heading"
        className="grid max-w-xl gap-3 rounded-lg border p-4"
      >
        <h2 id="contribute-heading" className="type-heading-sm">
          Help build PlacedIn
        </h2>
        <p className="type-body-sm text-muted-foreground">
          Know a great video, spot a broken link, or want a new sheet or
          roadmap? PlacedIn is open source: suggest it or send a pull request on
          GitHub.
        </p>
        <a
          href={REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "w-fit gap-1.5",
          )}
        >
          Contribute on GitHub
          <ArrowUpRightIcon aria-hidden className="size-4" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </section>
      <p className="type-meta text-muted-foreground">
        ~/sheets · ~/roadmaps · ~/saved
      </p>
    </main>
  );
}
