import { buttonVariants } from "@repo/ui/components/button";
import Link from "next/link";
import { DEFAULT_SIGNED_IN_PATH, SIGN_UP_PATH } from "@/lib/auth-routes";

export default function HomePage() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4 px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Main Project</h1>
      <p className="text-muted-foreground">
        Learning sheets, roadmaps and progress tracking.
      </p>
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
    </main>
  );
}
