import { describe, expect, test } from "bun:test";
import {
  DEFAULT_FILTERS,
  filterSheetSubjects,
  filtersHref,
  filtersKey,
  isFiltering,
  matchesSearch,
  normalizeQuery,
  parseSheetFilters,
  withFilterParams,
  type SheetFilters,
} from "./sheet-filters";

const f = (over: Partial<SheetFilters> = {}): SheetFilters => ({
  ...DEFAULT_FILTERS,
  ...over,
});

// Two subjects; the second would be collapsed on the page by default.
const p = (
  id: string,
  title: string,
  difficulty: "EASY" | "MEDIUM" | "HARD" | null,
) => ({
  id,
  title,
  difficulty,
});
const subjects = [
  {
    id: "s1",
    slug: "arrays",
    topics: [
      {
        id: "t1",
        problems: [
          p("p1", "Two Sum", "EASY"),
          p("p2", "Best Time to Buy and Sell Stock", "EASY"),
          p("p3", "Product of Array Except Self", "MEDIUM"),
        ],
        resources: [{ id: "r1" }],
      },
      { id: "reading", problems: [], resources: [{ id: "r2" }] },
    ],
  },
  {
    id: "s2",
    slug: "graphs",
    topics: [
      {
        id: "t2",
        problems: [
          p("p4", "Course Schedule", "MEDIUM"),
          p("p5", "Course Schedule II", "MEDIUM"),
          p("p6", "Word Ladder", "HARD"),
          p("p7", "Untitled", null),
        ],
        resources: [],
      },
    ],
  },
];

const ids = (result: { subjects: typeof subjects }) =>
  result.subjects.flatMap((s) =>
    s.topics.flatMap((t) => t.problems.map((x) => x.id)),
  );

describe("parseSheetFilters", () => {
  test("defaults for an empty URL", () => {
    expect(parseSheetFilters({}, { signedIn: true })).toEqual(DEFAULT_FILTERS);
  });

  test("reads every filter, case-insensitively", () => {
    const params = new URLSearchParams(
      "q=%20two%20%20sum%20&difficulty=MEDIUM&status=Completed&saved=not-saved",
    );
    expect(parseSheetFilters(params, { signedIn: true })).toEqual({
      q: "two sum",
      difficulty: "MEDIUM",
      status: "completed",
      saved: "not-saved",
    });
  });

  test("ignores unknown values", () => {
    expect(
      parseSheetFilters(
        { difficulty: "brutal", status: "maybe", saved: "yes" },
        { signedIn: true },
      ),
    ).toEqual(DEFAULT_FILTERS);
  });

  test("uses the first of repeated values", () => {
    expect(
      parseSheetFilters({ difficulty: ["hard", "easy"] }, { signedIn: false })
        .difficulty,
    ).toBe("HARD");
  });

  test("signed-out visitors never get completion or bookmark filters", () => {
    expect(
      parseSheetFilters(
        { q: "sum", difficulty: "easy", status: "completed", saved: "saved" },
        { signedIn: false },
      ),
    ).toEqual({ q: "sum", difficulty: "EASY", status: "all", saved: "all" });
  });

  test("caps very long search text", () => {
    expect(normalizeQuery("x".repeat(500))).toHaveLength(100);
    expect(normalizeQuery(42)).toBe("");
  });
});

describe("URL serialisation", () => {
  test("drops defaults and empty values", () => {
    expect(withFilterParams({}, DEFAULT_FILTERS).toString()).toBe("");
    expect(withFilterParams({}, f({ q: "   " })).toString()).toBe("");
  });

  test("writes the active filters in a stable order", () => {
    expect(
      withFilterParams(
        {},
        f({
          saved: "saved",
          q: "two sum",
          status: "not-completed",
          difficulty: "HARD",
        }),
      ).toString(),
    ).toBe("q=two+sum&difficulty=hard&status=not-completed&saved=saved");
  });

  test("keeps ?open= and other parameters, replaces old filter values", () => {
    const current = new URLSearchParams(
      "open=graphs&q=old&difficulty=easy&x=1",
    );
    expect(withFilterParams(current, f({ q: "new" })).toString()).toBe(
      "open=graphs&x=1&q=new",
    );
  });

  test("round-trips through the parser", () => {
    const filters = f({
      q: "course",
      difficulty: "MEDIUM",
      status: "completed",
      saved: "saved",
    });
    expect(
      parseSheetFilters(withFilterParams({}, filters), { signedIn: true }),
    ).toEqual(filters);
  });

  test("builds hrefs, with no '?' when nothing is left", () => {
    expect(filtersHref("/sheets/dsa", {}, DEFAULT_FILTERS)).toBe("/sheets/dsa");
    expect(
      filtersHref("/sheets/dsa", { open: "graphs" }, f({ difficulty: "EASY" })),
    ).toBe("/sheets/dsa?open=graphs&difficulty=easy");
    expect(filtersKey(DEFAULT_FILTERS)).toBe("");
  });
});

describe("matchesSearch", () => {
  test.each([
    ["two sum", "Two Sum"],
    ["SUM two", "Two Sum"],
    ["sched", "Course Schedule II"],
    ["array except", "Product of Array Except Self"],
    ["cafe", "Café Orders"],
    ["1 d", "1-D Dynamic Programming"],
    ["", "Anything"],
  ])("%p matches %p", (q, title) => {
    expect(matchesSearch(title, q)).toBe(true);
  });

  test.each([
    ["two three", "Two Sum"],
    ["ladder", "Two Sum"],
  ])("%p does not match %p", (q, title) => {
    expect(matchesSearch(title, q)).toBe(false);
  });
});

describe("filterSheetSubjects", () => {
  test("no filters: everything unchanged", () => {
    const r = filterSheetSubjects(subjects, DEFAULT_FILTERS);
    expect(r.active).toBe(false);
    expect(r.subjects).toEqual(subjects);
    expect(r).toMatchObject({
      matchCount: 7,
      totalCount: 7,
      emptyReason: null,
    });
  });

  test("search reaches subjects that are collapsed by default", () => {
    const r = filterSheetSubjects(subjects, f({ q: "course" }));
    expect(ids(r)).toEqual(["p4", "p5"]);
    expect(r.matchedSubjectSlugs).toEqual(["graphs"]);
    expect(r.subjects.map((s) => s.slug)).toEqual(["graphs"]);
  });

  test("keeps subject and topic context, hides resources and reading topics", () => {
    const r = filterSheetSubjects(subjects, f({ difficulty: "EASY" }));
    expect(r.subjects).toHaveLength(1);
    expect(r.subjects[0]?.topics.map((t) => t.id)).toEqual(["t1"]);
    expect(r.subjects[0]?.topics[0]?.resources).toEqual([]);
    expect(r.bySubject.get("s1")).toEqual({ matched: 2, total: 3 });
    expect(r.bySubject.get("s2")).toEqual({ matched: 0, total: 4 });
  });

  test("keeps original numbering", () => {
    const r = filterSheetSubjects(subjects, f({ difficulty: "HARD" }));
    expect(r.subjectNumbers.get("s2")).toBe(2);
    expect(r.problemNumbers.get("p6")).toBe(3);
  });

  test("problems without a difficulty never match a difficulty filter", () => {
    const r = filterSheetSubjects(
      subjects,
      f({ q: "untitled", difficulty: "EASY" }),
    );
    expect(r.matchCount).toBe(0);
  });

  const state = {
    completedProblemIds: new Set(["p1", "p4"]),
    savedProblemIds: new Set(["p4", "p6"]),
  };

  test("difficulty + completion combinations", () => {
    expect(
      ids(
        filterSheetSubjects(
          subjects,
          f({ difficulty: "MEDIUM", status: "completed" }),
          state,
        ),
      ),
    ).toEqual(["p4"]);
    expect(
      ids(
        filterSheetSubjects(
          subjects,
          f({ difficulty: "MEDIUM", status: "not-completed" }),
          state,
        ),
      ),
    ).toEqual(["p3", "p5"]);
    expect(
      ids(
        filterSheetSubjects(
          subjects,
          f({ difficulty: "EASY", status: "completed" }),
          state,
        ),
      ),
    ).toEqual(["p1"]);
  });

  test("saved and not-saved", () => {
    expect(
      ids(filterSheetSubjects(subjects, f({ saved: "saved" }), state)),
    ).toEqual(["p4", "p6"]);
    expect(
      ids(filterSheetSubjects(subjects, f({ saved: "not-saved" }), state)),
    ).toEqual(["p1", "p2", "p3", "p5", "p7"]);
  });

  test("all four filters at once", () => {
    const r = filterSheetSubjects(
      subjects,
      f({
        q: "course",
        difficulty: "MEDIUM",
        status: "completed",
        saved: "saved",
      }),
      state,
    );
    expect(ids(r)).toEqual(["p4"]);
    expect(r).toMatchObject({ matchCount: 1, totalCount: 7 });
  });

  test("without viewer data, completion/bookmark filters are not guessed", () => {
    const r = filterSheetSubjects(
      subjects,
      f({ status: "completed", saved: "saved" }),
    );
    expect(r.matchCount).toBe(7);
  });

  test("empty state: nothing matches the search text", () => {
    const r = filterSheetSubjects(
      subjects,
      f({ q: "zzz", difficulty: "EASY" }),
    );
    expect(r).toMatchObject({
      matchCount: 0,
      searchOnlyCount: 0,
      emptyReason: "search",
    });
  });

  test("empty state: the search matches but the other filters exclude it", () => {
    const r = filterSheetSubjects(
      subjects,
      f({ q: "two sum", difficulty: "HARD" }),
    );
    expect(r).toMatchObject({ matchCount: 0, emptyReason: "filters" });
    expect(r.searchOnlyCount).toBeGreaterThan(0);
  });

  test("empty state without search text is a filter miss", () => {
    const r = filterSheetSubjects(
      subjects,
      f({ difficulty: "HARD", status: "completed" }),
      state,
    );
    expect(r.emptyReason).toBe("filters");
  });

  test("isFiltering", () => {
    expect(isFiltering(DEFAULT_FILTERS)).toBe(false);
    expect(isFiltering(f({ saved: "saved" }))).toBe(true);
  });
});
