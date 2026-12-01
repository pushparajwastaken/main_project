import { buttonVariants } from "@repo/ui/components/button";
import Link from "next/link";
import { DEFAULT_SIGNED_IN_PATH, SIGN_UP_PATH } from "@/lib/auth-routes";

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
      <p className="type-meta text-muted-foreground">
        ~/sheets · ~/roadmaps · ~/saved
      </p>
    </main>
  );
}
