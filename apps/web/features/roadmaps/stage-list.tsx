import type { RoadmapGraph } from "../../lib/roadmap-graph";
import { listTitles, problemLabel } from "./topic-meta";

/**
 * Small-screen alternative to the graph (below md): topics grouped into
 * stages, where every prerequisite sits in an earlier stage.
 */
export function StageList({ graph }: { graph: RoadmapGraph }) {
  return (
    <ol aria-label="Roadmap stages" className="grid gap-6 md:hidden">
      {graph.stages.map((stage, i) => (
        <li key={i} className="grid gap-3">
          <h2 className="flex items-center gap-2 font-mono text-xs tracking-wide text-muted-foreground uppercase">
            <span className="flex size-6 items-center justify-center rounded-full border text-foreground tabular-nums">
              {i + 1}
            </span>
            Stage {i + 1}
          </h2>
          <ul className="grid gap-2 border-l pl-4 ml-3">
            {stage.map((node) => (
              <li key={node.id}>
                <a
                  href={node.href}
                  className="grid gap-1 rounded-lg border bg-card px-4 py-3 outline-none transition-[border-color,transform] duration-150 ease-out hover:border-foreground/25 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.99] motion-reduce:transition-none"
                >
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="font-semibold tracking-tight">
                      {node.topic.title}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                      {problemLabel(node.topic)}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {node.topic.subject.title}
                  </span>
                  {node.prerequisites.length > 0 ? (
                    <span className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1 text-xs text-muted-foreground">
                      Requires
                      <span className="sr-only">
                        : {listTitles(node.prerequisites)}
                      </span>
                      {node.prerequisites.map((prerequisite) => (
                        <span
                          key={prerequisite.slug}
                          aria-hidden
                          data-prerequisite={prerequisite.title}
                          className="rounded-sm bg-muted px-1.5 py-0.5 text-foreground"
                        >
                          {prerequisite.title}
                        </span>
                      ))}
                    </span>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      Start here
                    </span>
                  )}
                </a>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
