import { beforeEach, describe, expect, test } from "bun:test";
import {
  authApi,
  installServerMocks,
  NotFoundSignal,
  prismaFake,
  resetAuthApi,
  resetPrismaFake,
  signedInSession,
} from "../../../server/test-helpers";

installServerMocks();
const { default: SheetPage, generateMetadata } = await import("./page");
const { SubjectList } = await import("../../../features/sheets/subject-list");

const params = (slug: string, search: Record<string, string> = {}) => ({
  params: Promise.resolve({ slug }),
  searchParams: Promise.resolve(search),
});

type Element = { type: unknown; props: Record<string, unknown> };

/** Depth-first search of a React element tree (no rendering needed). */
function findElement(node: unknown, type: unknown): Element | undefined {
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findElement(child, type);
      if (found) return found;
    }
    return undefined;
  }
  if (!node || typeof node !== "object" || !("props" in node)) return undefined;
  const element = node as Element;
  if (element.type === type) return element;
  return findElement(element.props.children, type);
}

const subject = (slug: string) => ({
  id: slug,
  slug,
  title: slug,
  description: "",
  topics: [],
});

const sheet = {
  id: "s1",
  slug: "dsa-placement-sheet",
  title: "DSA Placement Sheet",
  description: "Core DSA.",
  subjects: [],
};

beforeEach(() => {
  resetPrismaFake();
  resetAuthApi();
});

describe("/sheets/[slug]", () => {
  test("responds 404 for an unknown slug", async () => {
    await expect(SheetPage(params("nope"))).rejects.toBeInstanceOf(
      NotFoundSignal,
    );
  });

  test("renders for signed-out visitors without reading any progress", async () => {
    prismaFake.sheet.findUnique.mockImplementation(async () => sheet);
    await expect(
      SheetPage(params("dsa-placement-sheet")),
    ).resolves.toBeTruthy();
    expect(prismaFake.userProblemProgress.findMany).not.toHaveBeenCalled();
    expect(prismaFake.userTopicProgress.findMany).not.toHaveBeenCalled();
    expect(prismaFake.bookmark.findMany).not.toHaveBeenCalled();
    expect(prismaFake.problemNote.findMany).not.toHaveBeenCalled();
    const list = findElement(
      await SheetPage(params("dsa-placement-sheet")),
      SubjectList,
    );
    expect(list).toBeUndefined(); // empty sheet: no list, and no progress
  });

  test("loads progress for the session user only", async () => {
    authApi.getSession.mockImplementation(async () => signedInSession);
    prismaFake.sheet.findUnique.mockImplementation(async () => ({
      ...sheet,
      subjects: [subject("arrays")],
    }));
    const tree = await SheetPage(params("dsa-placement-sheet"));
    const list = findElement(tree, SubjectList);
    expect(list?.props.viewer).toBeTruthy();
    expect(list?.props.saved).toBeTruthy();
    const [bookmarkArgs] = prismaFake.bookmark.findMany.mock.calls.at(-1) ?? [];
    expect((bookmarkArgs as { where: { userId: string } }).where.userId).toBe(
      "user-1",
    );
    for (const fn of [
      prismaFake.userProblemProgress.findMany,
      prismaFake.userTopicProgress.findMany,
      prismaFake.problemNote.findMany,
    ]) {
      const args = fn.mock.calls.at(-1)?.[0] as { where: { userId: string } };
      expect(args.where.userId).toBe("user-1");
    }
  });

  test("uses the sheet for metadata, and a fallback when missing", async () => {
    prismaFake.sheet.findUnique.mockImplementation(async () => sheet);
    expect(await generateMetadata(params("dsa-placement-sheet"))).toEqual({
      title: "DSA Placement Sheet",
      description: "Core DSA.",
    });
    prismaFake.sheet.findUnique.mockImplementation(async () => null);
    expect(await generateMetadata(params("nope"))).toEqual({
      title: "Sheet not found",
    });
  });

  test("?open= expands that subject (for roadmap deep links)", async () => {
    prismaFake.sheet.findUnique.mockImplementation(async () => ({
      ...sheet,
      subjects: [subject("arrays"), subject("graphs")],
    }));
    const open = async (search: Record<string, string>) =>
      findElement(
        await SheetPage(params("dsa-placement-sheet", search)),
        SubjectList,
      )?.props.defaultOpen;

    expect(await open({ open: "graphs" })).toEqual(["graphs"]);
    expect(await open({})).toEqual(["arrays"]);
    expect(await open({ open: "not-a-subject" })).toEqual(["arrays"]);
  });
});

// ─── Search and filters ──────────────────────────────────────────────────────

const { SheetFilterBar } =
  await import("../../../features/sheets/sheet-filters");
const { FilterEmptyState } =
  await import("../../../features/sheets/filter-empty-state");

const problem = (id: string, title: string, difficulty: string) => ({
  id,
  slug: id,
  title,
  link: null,
  difficulty,
});
const filterSheet = {
  ...sheet,
  subjects: [
    {
      id: "arrays",
      slug: "arrays",
      title: "Arrays",
      description: "",
      topics: [
        {
          id: "t-arrays",
          slug: "array-basics",
          title: "Array Basics",
          description: null,
          hasProblems: true,
          problems: [
            problem("p1", "Two Sum", "EASY"),
            problem("p2", "Product of Array Except Self", "MEDIUM"),
          ],
          resources: [
            { id: "r1", title: "R", link: "https://x", description: "" },
          ],
        },
      ],
    },
    {
      // Collapsed by default: only the first subject starts open.
      id: "graphs",
      slug: "graphs",
      title: "Graphs",
      description: "",
      topics: [
        {
          id: "t-graphs",
          slug: "topological-sort",
          title: "Topological Sort",
          description: null,
          hasProblems: true,
          problems: [
            problem("p3", "Course Schedule", "MEDIUM"),
            problem("p4", "Alien Dictionary", "HARD"),
          ],
          resources: [],
        },
      ],
    },
  ],
};

async function render(search: Record<string, string>) {
  return SheetPage(params("dsa-placement-sheet", search));
}

function problemIds(list: Element | undefined) {
  const subjects = list?.props.subjects as typeof filterSheet.subjects;
  return subjects.flatMap((s) =>
    s.topics.flatMap((t) => t.problems.map((p) => p.id)),
  );
}

describe("/sheets/[slug] search and filters", () => {
  beforeEach(() => {
    prismaFake.sheet.findUnique.mockImplementation(async () => filterSheet);
  });

  test("search finds problems in subjects that are collapsed by default", async () => {
    const tree = await render({ q: "course" });
    const list = findElement(tree, SubjectList);
    expect(problemIds(list)).toEqual(["p3"]);
    expect(list?.props.defaultOpen).toEqual(["graphs"]);
    expect(findElement(tree, SheetFilterBar)?.props).toMatchObject({
      matchCount: 1,
      totalCount: 4,
      filters: { q: "course" },
    });
  });

  test("several filters at once, with the matching subjects expanded", async () => {
    const list = findElement(
      await render({ difficulty: "medium", q: "e" }),
      SubjectList,
    );
    expect(problemIds(list)).toEqual(["p2", "p3"]);
    expect(list?.props.defaultOpen).toEqual(["arrays", "graphs"]);
  });

  test("no filters: unchanged layout and the roadmap ?open= deep link still works", async () => {
    const list = findElement(await render({ open: "graphs" }), SubjectList);
    expect(list?.props.defaultOpen).toEqual(["graphs"]);
    expect(list?.props.filter).toBeNull();
    expect(problemIds(list)).toEqual(["p1", "p2", "p3", "p4"]);
  });

  test("signed-out: completion/bookmark filters are ignored and hidden, no personal data read", async () => {
    const tree = await render({ status: "completed", saved: "saved" });
    expect(findElement(tree, SheetFilterBar)?.props).toMatchObject({
      signedIn: false,
      filters: { status: "all", saved: "all" },
    });
    expect(problemIds(findElement(tree, SubjectList))).toHaveLength(4);
    expect(prismaFake.userProblemProgress.findMany).not.toHaveBeenCalled();
    expect(prismaFake.bookmark.findMany).not.toHaveBeenCalled();
  });

  test("signed-in: completion and bookmark filters use the viewer's own data", async () => {
    authApi.getSession.mockImplementation(async () => signedInSession);
    prismaFake.userProblemProgress.findMany.mockImplementation(async () => [
      { problemId: "p3" },
    ]);
    prismaFake.bookmark.findMany.mockImplementation(async () => [
      { problemId: "p4", topicId: null },
    ]);

    const done = findElement(
      await render({ status: "completed" }),
      SubjectList,
    );
    expect(problemIds(done)).toEqual(["p3"]);
    const todo = findElement(
      await render({ status: "not-completed", difficulty: "medium" }),
      SubjectList,
    );
    expect(problemIds(todo)).toEqual(["p2"]);
    const savedOnly = findElement(
      await render({ saved: "saved" }),
      SubjectList,
    );
    expect(problemIds(savedOnly)).toEqual(["p4"]);
    const unsaved = findElement(
      await render({ saved: "not-saved" }),
      SubjectList,
    );
    expect(problemIds(unsaved)).toEqual(["p1", "p2", "p3"]);
    expect(findElement(await render({}), SheetFilterBar)?.props.signedIn).toBe(
      true,
    );
  });

  test("empty state when the search text matches nothing", async () => {
    const tree = await render({ q: "zzz", open: "graphs" });
    expect(findElement(tree, SubjectList)).toBeUndefined();
    expect(findElement(tree, FilterEmptyState)?.props).toEqual({
      reason: "search",
      query: "zzz",
      clearAllHref: "/sheets/dsa-placement-sheet?open=graphs",
      clearSearchHref: "/sheets/dsa-placement-sheet?open=graphs",
    });
  });

  test("empty state when the search matches but filters exclude it", async () => {
    const tree = await render({ q: "two sum", difficulty: "hard" });
    expect(findElement(tree, FilterEmptyState)?.props).toMatchObject({
      reason: "filters",
      clearAllHref: "/sheets/dsa-placement-sheet",
      clearSearchHref: "/sheets/dsa-placement-sheet?difficulty=hard",
    });
  });
});

// ─── Notes ───────────────────────────────────────────────────────────────────

const { NoteDrawer } = await import("../../../features/notes/note-drawer");

describe("/sheets/[slug] notes", () => {
  beforeEach(() => {
    prismaFake.sheet.findUnique.mockImplementation(async () => filterSheet);
  });

  test("signed-out: no note triggers, no drawer, no notes read", async () => {
    const tree = await render({});
    expect(findElement(tree, SubjectList)?.props.notes).toBeNull();
    expect(findElement(tree, NoteDrawer)).toBeUndefined();
    expect(prismaFake.problemNote.findMany).not.toHaveBeenCalled();
  });

  test("signed-in: which problems have notes (this sheet, this user) and the drawer", async () => {
    authApi.getSession.mockImplementation(async () => signedInSession);
    prismaFake.problemNote.findMany.mockImplementation(async () => [
      { problemId: "p3" },
    ]);
    const tree = await render({});
    const notes = findElement(tree, SubjectList)?.props.notes as Set<string>;
    expect([...notes]).toEqual(["p3"]);
    expect(prismaFake.problemNote.findMany).toHaveBeenCalledWith({
      where: {
        userId: "user-1",
        problem: { topic: { subject: { sheetId: "s1" } } },
      },
      select: { problemId: true },
    });
    expect(findElement(tree, NoteDrawer)).toBeTruthy();
  });

  test("notes don't change completion or bookmark filtering", async () => {
    authApi.getSession.mockImplementation(async () => signedInSession);
    prismaFake.problemNote.findMany.mockImplementation(async () => [
      { problemId: "p1" },
      { problemId: "p2" },
    ]);
    const tree = await render({ saved: "saved" });
    expect(findElement(tree, FilterEmptyState)?.props.reason).toBe("filters");
  });
});
