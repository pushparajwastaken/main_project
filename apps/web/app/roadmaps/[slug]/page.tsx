import { ArrowLeftIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RoadmapGraphView } from "@/features/roadmaps/roadmap-graph-view";
import { StageList } from "@/features/roadmaps/stage-list";
import { buildRoadmapGraph } from "@/lib/roadmap-graph";
import { getTopicProgressForUser } from "@/server/progress";
import { getRoadmapBySlug } from "@/server/roadmaps";
import { getSession } from "@/server/session";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: PageProps<"/roadmaps/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const roadmap = await getRoadmapBySlug(slug);
  if (!roadmap) return { title: "Roadmap not found" };
  return {
    title: roadmap.title,
    description: roadmap.description ?? undefined,
  };
}

export default async function RoadmapPage({
  params,
}: PageProps<"/roadmaps/[slug]">) {
  const { slug } = await params;
  const [roadmap, session] = await Promise.all([
    getRoadmapBySlug(slug),
    getSession(),
  ]);
  if (!roadmap) notFound();
  const graph = buildRoadmapGraph(roadmap.nodes, roadmap.edges);
  // Public for everyone; the signed-in user's topic states are layered on top.
  const progress = session
    ? await getTopicProgressForUser(
        session.user.id,
        roadmap.nodes.map((node) => node.topic.id),
      )
    : null;

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 sm:py-16">
      <header className="grid max-w-5xl gap-4">
        <nav aria-label="Breadcrumb">
          <Link
            href="/roadmaps"
            className="inline-flex items-center gap-1.5 rounded-sm font-mono text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <ArrowLeftIcon aria-hidden className="size-3.5" />
            ~/roadmaps/<span className="text-foreground">{roadmap.slug}</span>
          </Link>
        </nav>
        <div className="grid gap-3">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {roadmap.title}
          </h1>
          {roadmap.description ? (
            <p className="max-w-2xl text-muted-foreground">
              {roadmap.description}
            </p>
          ) : null}
        </div>
        <p className="font-mono text-xs tracking-tight text-muted-foreground">
          {graph.nodes.length} topics · {graph.edges.length} prerequisites ·{" "}
          {graph.stages.length} stages
        </p>
      </header>

      {graph.nodes.length > 0 ? (
        <>
          <RoadmapGraphView
            graph={graph}
            title={roadmap.title}
            progress={progress}
          />
          <StageList graph={graph} progress={progress} />
        </>
      ) : (
        <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          This roadmap has no topics yet.
        </p>
      )}
    </main>
  );
}
