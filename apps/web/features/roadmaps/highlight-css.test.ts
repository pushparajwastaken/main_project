import { describe, expect, test } from "bun:test";
import {
  buildRoadmapGraph,
  type RoadmapNodeInput,
} from "../../lib/roadmap-graph";
import { buildHighlightCss } from "./highlight-css";

const node = (id: string, y: string): RoadmapNodeInput => ({
  id,
  x: "0",
  y,
  topic: {
    id,
    slug: `topic-${id}"]{}`, // hostile slug must never reach the CSS
    title: id,
    problemCount: 0,
    subject: { slug: "s", title: "S" },
    sheetSlug: "sheet",
  },
});

const graph = buildRoadmapGraph(
  [node("a", "0"), node("b", "140"), node("c", "280")],
  [
    { id: "1", fromId: "a", toId: "b" },
    { id: "2", fromId: "b", toId: "c" },
  ],
);
const css = buildHighlightCss(graph);

describe("buildHighlightCss", () => {
  test("highlights a node with its direct neighbours only", () => {
    expect(css).toContain(
      '[data-roadmap-graph]:has([data-node="n1"]:focus-visible) :is([data-node="n1"],[data-node="n0"],[data-node="n2"]){opacity:1}',
    );
    expect(css).toContain(
      '[data-roadmap-graph]:has([data-node="n0"]:focus-visible) :is([data-node="n0"],[data-node="n1"]){opacity:1}',
    );
  });

  test("highlights the node's edges", () => {
    expect(css).toContain(
      ':is([data-from="n1"],[data-to="n1"]){opacity:1;stroke:var(--foreground)',
    );
  });

  test("gates hover behind pointer devices and respects reduced motion", () => {
    expect(css).toMatch(
      /@media \(hover:hover\) and \(pointer:fine\)\{[^]*:hover/,
    );
    expect(css).toContain("@media (prefers-reduced-motion:reduce)");
  });

  test("only uses generated keys, never content", () => {
    expect(css).not.toContain("topic-");
  });
});
