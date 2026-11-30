import type { Metadata } from "next";
import { ContentCard } from "@/features/content/content-card";
import { listRoadmaps } from "@/server/roadmaps";

export const metadata: Metadata = {
  title: "Roadmaps",
  description: "Suggested learning orders through the PlacedIn sheets.",
};

// Read from the database per request, so builds need no database.
export const dynamic = "force-dynamic";

export default async function RoadmapsPage() {
  const roadmaps = await listRoadmaps();

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-6 py-12 sm:py-16">
      <header className="grid gap-3">
        <p className="font-mono text-xs text-muted-foreground">~/roadmaps</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Roadmaps
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Not sure where to start? Follow a roadmap: each topic builds on the
          ones before it.
        </p>
      </header>

      {roadmaps.length > 0 ? (
        <ul className="grid gap-4 md:grid-cols-2">
          {roadmaps.map((roadmap) => (
            <li key={roadmap.slug}>
              <ContentCard
                href={`/roadmaps/${roadmap.slug}`}
                section="roadmaps"
                slug={roadmap.slug}
                title={roadmap.title}
                description={roadmap.description}
                meta={
                  <p className="font-mono text-xs tracking-tight text-muted-foreground">
                    {roadmap.topicCount} topics · {roadmap.edgeCount}{" "}
                    prerequisites
                  </p>
                }
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          No roadmaps have been published yet.
        </p>
      )}
    </main>
  );
}
