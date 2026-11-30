import { describe, expect, test } from "bun:test";
import { roadmaps } from "../../../packages/db/prisma/seed/roadmaps";
import { sheets } from "../../../packages/db/prisma/seed/sheets";
import {
  buildRoadmapGraph,
  CANVAS_PADDING,
  NODE_WIDTH,
  parseCoordinate,
  topicHref,
  type RoadmapEdgeInput,
  type RoadmapNodeInput,
  type RoadmapTopic,
} from "./roadmap-graph";
import { resolveOpenSubjects } from "./sheet-navigation";

// ─── Fixtures from the real seed data ────────────────────────────────────────

/** Mirrors server/roadmaps.ts: resolve a seed TopicPath into a RoadmapTopic. */
function topicFromPath(path: string): RoadmapTopic {
  const [sheetSlug, subjectSlug, topicSlug] = path.split("/");
  const sheet = sheets.find((s) => s.slug === sheetSlug);
  const subject = sheet?.subjects.find((s) => s.slug === subjectSlug);
  const topic = subject?.topics.find((t) => t.slug === topicSlug);
  if (!sheet || !subject || !topic) throw new Error(`unknown topic ${path}`);
  return {
    id: path,
    slug: topic.slug,
    title: topic.title,
    problemCount: topic.problems?.length ?? 0,
    subject: { slug: subject.slug, title: subject.title },
    sheetSlug: sheet.slug,
  };
}

const seedRoadmap = roadmaps.find((r) => r.slug === "dsa-roadmap");
if (!seedRoadmap) throw new Error("dsa-roadmap missing from seed");

// Coordinates go through String() exactly like prisma/seed.ts stores them.
const seedNodes: RoadmapNodeInput[] = seedRoadmap.nodes.map((n) => ({
  id: n.topic,
  x: String(n.x),
  y: String(n.y),
  topic: topicFromPath(n.topic),
}));
const seedEdges: RoadmapEdgeInput[] = seedRoadmap.edges.map(([from, to]) => ({
  id: `${from}->${to}`,
  fromId: from,
  toId: to,
}));
const graph = buildRoadmapGraph(seedNodes, seedEdges);
const byId = new Map(graph.nodes.map((n) => [n.id, n]));

describe("seeded DSA roadmap", () => {
  test("renders all 17 topic nodes and 17 prerequisite edges", () => {
    expect(graph.nodes).toHaveLength(17);
    expect(graph.edges).toHaveLength(17);
    expect(graph.edges.every((edge) => edge.path !== null)).toBe(true);
  });

  test("keeps every stored coordinate exactly", () => {
    for (const seed of seedRoadmap.nodes) {
      expect(byId.get(seed.topic)?.position).toEqual({ x: seed.x, y: seed.y });
    }
    const maxX = Math.max(...seedRoadmap.nodes.map((n) => n.x));
    expect(graph.width).toBe(maxX + NODE_WIDTH + CANVAS_PADDING * 2);
  });

  test("every prerequisite sits in an earlier stage", () => {
    for (const edge of graph.edges) {
      expect(edge.from.stage).toBeLessThan(edge.to.stage);
    }
    // Stages are contiguous and the reading order follows them.
    expect(graph.stages.flat().map((n) => n.id)).toEqual(
      graph.nodes.map((n) => n.id),
    );
    expect(graph.stages.every((stage) => stage.length > 0)).toBe(true);
    expect(graph.stages[0]?.map((n) => n.topic.slug)).toEqual(["array-basics"]);
  });

  test("lists each topic's prerequisites", () => {
    const shortest = graph.nodes.find((n) => n.topic.slug === "shortest-paths");
    expect(shortest?.prerequisites.map((t) => t.slug).sort()).toEqual([
      "graph-traversal",
      "heaps",
    ]);
  });

  test("every node links to an existing topic with its subject opened", () => {
    for (const node of graph.nodes) {
      const url = new URL(node.href, "http://placedin.test");
      const [, section, sheetSlug] = url.pathname.split("/");
      expect(section).toBe("sheets");
      const sheet = sheets.find((s) => s.slug === sheetSlug);
      const open = url.searchParams.get("open");
      const subject = sheet?.subjects.find((s) => s.slug === open);
      const anchor = decodeURIComponent(url.hash.slice(1));
      expect(subject?.topics.some((t) => t.slug === anchor)).toBe(true);
      // The sheet page will expand exactly that subject.
      expect(
        resolveOpenSubjects(sheet?.subjects.map((s) => s.slug) ?? [], open),
      ).toEqual([open as string]);
    }
  });

  test("topic anchors are unique within each sheet", () => {
    for (const sheet of sheets) {
      const slugs = sheet.subjects.flatMap((s) => s.topics.map((t) => t.slug));
      expect(new Set(slugs).size).toBe(slugs.length);
    }
  });
});

// ─── Unit behaviour ──────────────────────────────────────────────────────────

const topic = (slug: string): RoadmapTopic => ({
  id: slug,
  slug,
  title: slug.toUpperCase(),
  problemCount: 1,
  subject: { slug: "subj", title: "Subject" },
  sheetSlug: "sheet",
});
const node = (id: string, x = "0", y = "0"): RoadmapNodeInput => ({
  id,
  x,
  y,
  topic: topic(id),
});

describe("parseCoordinate", () => {
  test.each([
    ["240", 240],
    ["0", 0],
    ["140.5", 140.5],
    ["-20", -20],
  ])("parses %p", (value, expected) => {
    expect(parseCoordinate(value)).toBe(expected);
  });

  test.each(["", " ", "abc", "12px", "NaN", "Infinity"])(
    "rejects %p",
    (value) => {
      expect(parseCoordinate(value)).toBeNull();
    },
  );
});

describe("topicHref", () => {
  test("builds ?open=<subject>#<topic>", () => {
    expect(topicHref(topic("two-pointers"))).toBe(
      "/sheets/sheet?open=subj#two-pointers",
    );
  });
});

describe("buildRoadmapGraph", () => {
  test("uses the longest prerequisite chain as the stage", () => {
    const g = buildRoadmapGraph(
      [node("a"), node("b"), node("c")],
      [
        { id: "1", fromId: "a", toId: "b" },
        { id: "2", fromId: "b", toId: "c" },
        { id: "3", fromId: "a", toId: "c" },
      ],
    );
    expect(g.nodes.map((n) => [n.id, n.stage])).toEqual([
      ["a", 0],
      ["b", 1],
      ["c", 2],
    ]);
  });

  test("orders a stage top-to-bottom, then left-to-right", () => {
    const g = buildRoadmapGraph(
      [node("right", "480", "0"), node("low", "0", "140"), node("left")],
      [],
    );
    expect(g.nodes.map((n) => n.id)).toEqual(["left", "right", "low"]);
  });

  test("keeps nodes with invalid coordinates out of the drawing only", () => {
    const g = buildRoadmapGraph(
      [node("a"), node("b", "oops", "140")],
      [{ id: "1", fromId: "a", toId: "b" }],
    );
    expect(g.nodes.find((n) => n.id === "b")?.position).toBeNull();
    expect(g.edges[0]?.path).toBeNull();
    expect(g.stages.map((s) => s.map((n) => n.id))).toEqual([["a"], ["b"]]);
  });

  test("ignores edges to unknown nodes and survives a cycle", () => {
    const g = buildRoadmapGraph(
      [node("a"), node("b"), node("c")],
      [
        { id: "1", fromId: "a", toId: "ghost" },
        { id: "2", fromId: "b", toId: "c" },
        { id: "3", fromId: "c", toId: "b" },
      ],
    );
    expect(g.edges).toHaveLength(2);
    expect(g.nodes.find((n) => n.id === "a")?.stage).toBe(0);
    expect(g.nodes.find((n) => n.id === "b")?.stage).toBe(1);
  });

  test("handles an empty roadmap", () => {
    const g = buildRoadmapGraph([], []);
    expect(g).toEqual({
      nodes: [],
      edges: [],
      stages: [],
      width: CANVAS_PADDING * 2,
      height: CANVAS_PADDING * 2,
    });
  });
});
