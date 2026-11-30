import { Button } from "@repo/ui/components/button";

export default function HomePage() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4 px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Main Project</h1>
      <p className="text-muted-foreground">
        Learning sheets, roadmaps and progress tracking.
      </p>
      <div>
        <Button>Get started</Button>
      </div>
    </main>
  );
}
