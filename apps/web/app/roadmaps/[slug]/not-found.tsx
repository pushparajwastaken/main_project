import { buttonVariants } from "@repo/ui/components/button";
import Link from "next/link";

export default function RoadmapNotFound() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col items-start gap-4 px-6 py-16">
      <p className="font-mono text-xs text-muted-foreground">
        404 · ~/roadmaps
      </p>
      <h1 className="text-2xl font-semibold tracking-tight">
        That roadmap doesn&apos;t exist
      </h1>
      <p className="text-muted-foreground">
        It may have been renamed or removed.
      </p>
      <Link href="/roadmaps" className={buttonVariants({ variant: "outline" })}>
        Browse all roadmaps
      </Link>
    </main>
  );
}
