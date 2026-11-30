import { topicAnchorId } from "./sheet-navigation";

// Pure roadmap layout: no React, no database. Coordinates are used exactly as
// stored (see CLAUDE.md): RoadmapNode.x / .y are numeric strings giving the
// node's top-left corner in px. They are parsed here, never rewritten.

export const NODE_WIDTH = 200;
export const NODE_HEIGHT = 76;
/** Room around the canvas so strokes and focus rings are not clipped. */
export const CANVAS_PADDING = 8;

export type RoadmapTopic = {
  slug: string;
  title: string;
  problemCount: number;
  subject: { slug: string; title: string };
  sheetSlug: string;
};

export type RoadmapNodeInput = {
  id: string;
  x: string;
  y: string;
  topic: RoadmapTopic;
};

export type RoadmapEdgeInput = { id: string; fromId: string; toId: string };

export type GraphNode = {
  id: string;
  /** Short, CSS-safe key used by the hover-highlight selectors. */
  key: string;
  topic: RoadmapTopic;
  href: string;
  /** Parsed top-left position, or null when the stored value is invalid. */
  position: { x: number; y: number } | null;
  /** 0-based: the longest prerequisite chain leading to this topic. */
  stage: number;
  prerequisites: RoadmapTopic[];
  dependents: RoadmapTopic[];
};

export type GraphEdge = {
  id: string;
  from: GraphNode;
  to: GraphNode;
  /** SVG path in canvas coordinates, or null if an endpoint has no position. */
  path: string | null;
};

export type RoadmapGraph = {
  /** Nodes in reading order: by stage, then top-to-bottom, left-to-right. */
  nodes: GraphNode[];
  edges: GraphEdge[];
  stages: GraphNode[][];
  width: number;
  height: number;
};

/** Parses a stored coordinate ("240", "140.5"); null if not a finite number. */
export function parseCoordinate(value: string): number | null {
  if (value.trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/** Link to a topic on its sheet page; `open` expands the topic's subject. */
export function topicHref(topic: RoadmapTopic): string {
  const query = new URLSearchParams({ open: topic.subject.slug });
  return `/sheets/${encodeURIComponent(topic.sheetSlug)}?${query}#${encodeURIComponent(topicAnchorId(topic.slug))}`;
}

/** Longest-path depth from the roots. Nodes caught in a cycle go last. */
function computeStages(
  ids: string[],
  edges: RoadmapEdgeInput[],
): Map<string, number> {
  const indegree = new Map(ids.map((id) => [id, 0]));
  const next = new Map(ids.map((id) => [id, [] as string[]]));
  for (const { fromId, toId } of edges) {
    if (!indegree.has(fromId) || !indegree.has(toId)) continue;
    next.get(fromId)?.push(toId);
    indegree.set(toId, (indegree.get(toId) ?? 0) + 1);
  }

  const stage = new Map<string, number>();
  const queue = ids.filter((id) => indegree.get(id) === 0);
  for (const id of queue) stage.set(id, 0);
  for (let i = 0; i < queue.length; i++) {
    const id = queue[i] as string;
    const depth = stage.get(id) ?? 0;
    for (const to of next.get(id) ?? []) {
      stage.set(to, Math.max(stage.get(to) ?? 0, depth + 1));
      const remaining = (indegree.get(to) ?? 0) - 1;
      indegree.set(to, remaining);
      if (remaining === 0) queue.push(to);
    }
  }

  const last = Math.max(-1, ...stage.values()) + 1;
  for (const id of ids)
    if (!stage.has(id) || indegree.get(id) !== 0) stage.set(id, last);
  return stage;
}

function edgePath(
  from: { x: number; y: number },
  to: { x: number; y: number },
) {
  const sx = from.x + NODE_WIDTH / 2 + CANVAS_PADDING;
  const sy = from.y + NODE_HEIGHT + CANVAS_PADDING;
  const ex = to.x + NODE_WIDTH / 2 + CANVAS_PADDING;
  // Stop short of the target so the arrowhead sits just above its border.
  const ey = to.y + CANVAS_PADDING - 3;
  const bend = Math.max(24, (ey - sy) / 2);
  return `M ${sx} ${sy} C ${sx} ${sy + bend}, ${ex} ${ey - bend}, ${ex} ${ey}`;
}

export function buildRoadmapGraph(
  inputNodes: RoadmapNodeInput[],
  inputEdges: RoadmapEdgeInput[],
): RoadmapGraph {
  const stageOf = computeStages(
    inputNodes.map((n) => n.id),
    inputEdges,
  );

  const sorted = inputNodes
    .map((node) => {
      const x = parseCoordinate(node.x);
      const y = parseCoordinate(node.y);
      return {
        node,
        position: x === null || y === null ? null : { x, y },
        stage: stageOf.get(node.id) ?? 0,
      };
    })
    .sort(
      (a, b) =>
        a.stage - b.stage ||
        (a.position?.y ?? 0) - (b.position?.y ?? 0) ||
        (a.position?.x ?? 0) - (b.position?.x ?? 0) ||
        a.node.topic.title.localeCompare(b.node.topic.title),
    );

  const byId = new Map<string, GraphNode>();
  const nodes = sorted.map(({ node, position, stage }, i): GraphNode => {
    const graphNode: GraphNode = {
      id: node.id,
      key: `n${i}`,
      topic: node.topic,
      href: topicHref(node.topic),
      position,
      stage,
      prerequisites: [],
      dependents: [],
    };
    byId.set(node.id, graphNode);
    return graphNode;
  });

  const edges: GraphEdge[] = [];
  for (const edge of inputEdges) {
    const from = byId.get(edge.fromId);
    const to = byId.get(edge.toId);
    if (!from || !to) continue;
    from.dependents.push(to.topic);
    to.prerequisites.push(from.topic);
    edges.push({
      id: edge.id,
      from,
      to,
      path:
        from.position && to.position
          ? edgePath(from.position, to.position)
          : null,
    });
  }

  const stages: GraphNode[][] = [];
  for (const node of nodes) (stages[node.stage] ??= []).push(node);

  const placed = nodes.flatMap((n) => (n.position ? [n.position] : []));
  const width =
    Math.max(0, ...placed.map((p) => p.x + NODE_WIDTH)) + CANVAS_PADDING * 2;
  const height =
    Math.max(0, ...placed.map((p) => p.y + NODE_HEIGHT)) + CANVAS_PADDING * 2;

  return { nodes, edges, stages: stages.filter(Boolean), width, height };
}
