import { Button } from "@repo/ui/components/button";
import { BookmarkIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { DashboardProgress } from "@/features/progress/dashboard-progress";
import { signOutAction } from "@/server/auth-actions";
import { countBookmarks } from "@/server/bookmarks";
import { getDashboardProgress } from "@/server/progress";
import { requireSession } from "@/server/session";

export const metadata: Metadata = { title: "Dashboard" };

function plural(n: number, noun: string) {
  return `${n} ${noun}${n === 1 ? "" : "s"}`;
}

export default async function DashboardPage() {
  const { user } = await requireSession("/dashboard");
  const [progress, saved] = await Promise.all([
    getDashboardProgress(user.id),
    countBookmarks(user.id),
  ]);

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-6 py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="grid gap-1">
          <p className="font-mono text-xs text-muted-foreground">~/dashboard</p>
          <h1 className="text-2xl font-semibold tracking-tight">
            Welcome back, {user.name}
          </h1>
          <p className="text-sm break-all text-muted-foreground">
            {user.email}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/saved"
            className="inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <BookmarkIcon aria-hidden className="size-4" />
            Saved
            <span className="font-mono text-xs text-muted-foreground">
              {plural(saved.problems, "problem")} ·{" "}
              {plural(saved.topics, "topic")}
            </span>
          </Link>
          <form action={signOutAction}>
            <Button type="submit" variant="outline">
              Sign out
            </Button>
          </form>
        </div>
      </header>
      <DashboardProgress data={progress} />
    </main>
  );
}
