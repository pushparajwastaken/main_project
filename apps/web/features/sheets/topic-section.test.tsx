import { describe, expect, test } from "bun:test";
import { installServerMocks } from "../../server/test-helpers";

installServerMocks();
const { TopicSection } = await import("./topic-section");
const { NoteTrigger } = await import("../notes/note-drawer");
const { BookmarkToggle } = await import("../bookmarks/bookmark-toggle");

type Element = { type: unknown; props: Record<string, unknown> };

/** Every element of `type` in a React element tree (no rendering needed). */
function findAll(node: unknown, type: unknown, found: Element[] = []) {
  if (Array.isArray(node)) {
    for (const child of node) findAll(child, type, found);
    return found;
  }
  if (!node || typeof node !== "object" || !("props" in node)) return found;
  const element = node as Element;
  if (element.type === type) found.push(element);
  findAll(element.props.children, type, found);
  return found;
}

const problem = (id: string, title: string) => ({
  id,
  slug: id,
  title,
  link: null,
  difficulty: "EASY" as const,
});

const topic = {
  id: "t1",
  slug: "array-basics",
  title: "Array Basics",
  description: null,
  hasProblems: true,
  problems: [problem("p1", "Two Sum"), problem("p2", "Best Time to Buy")],
  resources: [],
};

const noBookmarks = {
  problemIds: new Set<string>(),
  topicIds: new Set<string>(),
};

describe("problem row note action", () => {
  test("visitors get no note triggers", () => {
    const tree = TopicSection({
      topic,
      subjectTitle: "Arrays",
      viewer: null,
      saved: null,
      notes: null,
    });
    expect(findAll(tree, NoteTrigger)).toHaveLength(0);
  });

  test("every problem row has a note trigger that marks existing notes", () => {
    const tree = TopicSection({
      topic,
      subjectTitle: "Arrays",
      viewer: null,
      saved: noBookmarks,
      notes: new Set(["p2"]),
    });
    const triggers = findAll(tree, NoteTrigger).map((t) => t.props);
    expect(triggers).toEqual([
      {
        problemId: "p1",
        problemTitle: "Two Sum",
        context: "Arrays · Array Basics",
        hasNote: false,
      },
      {
        problemId: "p2",
        problemTitle: "Best Time to Buy",
        context: "Arrays · Array Basics",
        hasNote: true,
      },
    ]);
    // Notes are independent of bookmarks: a noted problem isn't shown as saved.
    const toggles = findAll(tree, BookmarkToggle).filter(
      (t) => t.props.kind === "problem",
    );
    expect(toggles.map((t) => t.props.saved)).toEqual([false, false]);
  });
});
