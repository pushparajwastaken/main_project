import { Button } from "@repo/ui/components/button";
import type { Metadata } from "next";
import { DashboardProgress } from "@/features/progress/dashboard-progress";
import { signOutAction } from "@/server/auth-actions";
import { getDashboardProgress } from "@/server/progress";
import { requireSession } from "@/server/session";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const { user } = await requireSession("/dashboard");
  const progress = await getDashboardProgress(user.id);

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
        <form action={signOutAction}>
          <Button type="submit" variant="outline">
            Sign out
          </Button>
        </form>
      </header>
      <DashboardProgress data={progress} />
    </main>
  );
}
