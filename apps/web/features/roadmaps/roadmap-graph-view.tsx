import {
  CANVAS_PADDING,
  NODE_HEIGHT,
  NODE_WIDTH,
  type GraphNode,
  type RoadmapGraph,
} from "../../lib/roadmap-graph";
import { cn } from "@repo/ui/lib/utils";
import { buildHighlightCss } from "./highlight-css";
import { listTitles } from "./topic-meta";
import {
  STATE_BORDER,
  StateLegend,
  stateLabel,
  TopicStateLine,
  type TopicProgressMap,
} from "./topic-state";

// Topic links are plain <a> on purpose: a full load lets the browser scroll to
// #topic and apply :target natively (client-side pushState does neither).
function GraphNodeLink({
  node,
  progress,
}: {
  node: GraphNode;
  progress: TopicProgressMap | null;
}) {
  const topicProgress = progress?.get(node.topic.id);
  const state = stateLabel(topicProgress);
  return (
    <a
      href={node.href}
      data-node={node.key}
      data-state={topicProgress?.state}
      title={node.topic.title}
      className={cn(
        "flex h-full flex-col gap-1 rounded-lg border bg-background px-3 py-2.5 shadow-xs outline-none hover:border-foreground/30 focus-visible:ring-3 focus-visible:ring-ring/50",
        topicProgress && STATE_BORDER[topicProgress.state],
      )}
    >
      <span
        title={node.topic.subject.title}
        className="truncate type-meta-sm text-muted-foreground"
      >
        {node.topic.subject.title}
      </span>
      <span className="line-clamp-2 shrink-0 type-heading-sm">
        {node.topic.title}
      </span>
      <TopicStateLine
        topic={node.topic}
        progress={topicProgress}
        className="mt-auto"
      />
      {/* Text alternative for the edges drawn in the SVG (and the state). */}
      <span className="sr-only">
        {state ? `. ${state}` : ""}
        {node.prerequisites.length > 0
          ? `. Requires: ${listTitles(node.prerequisites)}.`
          : ". Starting point."}
        {node.dependents.length > 0
          ? ` Leads to: ${listTitles(node.dependents)}.`
          : ""}
      </span>
    </a>
  );
}

function Legend({ withProgress }: { withProgress: boolean }) {
  return (
    <figcaption className="flex flex-wrap items-center gap-x-6 gap-y-2 type-meta text-muted-foreground">
      {withProgress ? (
        <StateLegend />
      ) : (
        <span className="flex items-center gap-2">
          <span
            aria-hidden
            className="inline-block h-3.5 w-6 rounded-sm border bg-background"
          />
          Topic · opens on its sheet
        </span>
      )}
      <span className="flex items-center gap-2">
        <svg aria-hidden width="28" height="10" viewBox="0 0 28 10">
          <path
            d="M1 5 H22"
            className="stroke-muted-foreground"
            strokeWidth="1.5"
          />
          <path d="M21 1.5 L26 5 L21 8.5 Z" className="fill-muted-foreground" />
        </svg>
        Prerequisite → next topic
      </span>
      <span>Hover or focus a topic to trace its links</span>
    </figcaption>
  );
}

/**
 * Desktop graph (md and up). Nodes sit at their stored x/y; an SVG layer
 * behind them draws the prerequisite edges. Fully server-rendered.
 */
export function RoadmapGraphView({
  graph,
  title,
  progress,
}: {
  graph: RoadmapGraph;
  title: string;
  /** The signed-in user's topic progress; null for visitors. */
  progress: TopicProgressMap | null;
}) {
  const placed = graph.nodes.filter((node) => node.position);

  return (
    <figure
      aria-label={`${title}: ${graph.nodes.length} topics connected by ${graph.edges.length} prerequisites`}
      className="hidden gap-4 md:grid"
    >
      <div className="overflow-x-auto rounded-xl border bg-card/50 p-2 [background-image:radial-gradient(var(--border)_1px,transparent_1px)] [background-size:20px_20px]">
        <div
          data-roadmap-graph
          className="relative mx-auto"
          style={{ width: graph.width, height: graph.height }}
        >
          <style>{buildHighlightCss(graph)}</style>
          <svg
            aria-hidden
            focusable="false"
            className="absolute inset-0 overflow-visible"
            width={graph.width}
            height={graph.height}
            viewBox={`0 0 ${graph.width} ${graph.height}`}
          >
            <defs>
              {(
                [
                  ["roadmap-arrow", "var(--muted-foreground)"],
                  ["roadmap-arrow-active", "var(--foreground)"],
                ] as const
              ).map(([id, fill]) => (
                <marker
                  key={id}
                  id={id}
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="7"
                  markerHeight="7"
                  orient="auto-start-reverse"
                >
                  <path d="M0 1 L9 5 L0 9 Z" style={{ fill }} />
                </marker>
              ))}
            </defs>
            {graph.edges.map((edge) =>
              edge.path ? (
                <path
                  key={edge.id}
                  data-edge
                  data-from={edge.from.key}
                  data-to={edge.to.key}
                  d={edge.path}
                  fill="none"
                  strokeWidth={1.5}
                  markerEnd="url(#roadmap-arrow)"
                  className="stroke-muted-foreground opacity-60"
                />
              ) : null,
            )}
          </svg>
          <ol aria-label="Topics in prerequisite order">
            {placed.map((node) => (
              <li
                key={node.id}
                className="absolute"
                style={{
                  left: (node.position?.x ?? 0) + CANVAS_PADDING,
                  top: (node.position?.y ?? 0) + CANVAS_PADDING,
                  width: NODE_WIDTH,
                  height: NODE_HEIGHT,
                }}
              >
                <GraphNodeLink node={node} progress={progress} />
              </li>
            ))}
          </ol>
        </div>
      </div>
      <Legend withProgress={progress !== null} />
    </figure>
  );
}
