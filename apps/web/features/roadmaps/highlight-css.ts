import type { RoadmapGraph } from "../../lib/roadmap-graph";

const ROOT = "[data-roadmap-graph]";

/**
 * Hover/focus highlighting without client JavaScript. Hovering (or keyboard-
 * focusing) a topic dims everything except that topic, its direct
 * prerequisites/dependents and the edges between them. Selectors only use
 * generated keys ("n0", "n1", ...), never user content.
 */
export function buildHighlightCss(graph: RoadmapGraph): string {
  const neighbours = new Map<string, Set<string>>(
    graph.nodes.map((node) => [node.key, new Set([node.key])]),
  );
  for (const edge of graph.edges) {
    neighbours.get(edge.from.key)?.add(edge.to.key);
    neighbours.get(edge.to.key)?.add(edge.from.key);
  }

  const rulesFor = (state: ":hover" | ":focus-visible") => {
    const active = `${ROOT}:has([data-node]${state})`;
    const rules = [
      `${active} [data-node]{opacity:.4}`,
      `${active} [data-edge]{opacity:.2}`,
    ];
    for (const [key, keys] of neighbours) {
      const when = `${ROOT}:has([data-node="${key}"]${state})`;
      const nodes = [...keys].map((k) => `[data-node="${k}"]`).join(",");
      rules.push(
        `${when} :is(${nodes}){opacity:1}`,
        `${when} :is([data-from="${key}"],[data-to="${key}"]){opacity:1;stroke:var(--foreground);marker-end:url(#roadmap-arrow-active)}`,
      );
    }
    return rules.join("\n");
  };

  return [
    `${ROOT} [data-node],${ROOT} [data-edge]{transition:opacity 150ms var(--ease-out),stroke 150ms var(--ease-out)}`,
    `@media (hover:hover) and (pointer:fine){\n${rulesFor(":hover")}\n}`,
    rulesFor(":focus-visible"),
    `@media (prefers-reduced-motion:reduce){${ROOT} [data-node],${ROOT} [data-edge]{transition:none}}`,
  ].join("\n");
}
