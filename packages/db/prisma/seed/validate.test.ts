import { describe, expect, test } from "bun:test";
import { roadmaps } from "./roadmaps";
import { sheets } from "./sheets";
import type { RoadmapSeed, SheetSeed } from "./types";
import { resourceLinkProblem, validateSeed } from "./validate";

function sheet(overrides: Partial<SheetSeed> = {}): SheetSeed {
  return {
    slug: "s",
    title: "S",
    description: "",
    subjects: [
      {
        slug: "sub",
        title: "Sub",
        description: "",
        topics: [
          { slug: "a", title: "A", problems: [{ slug: "p", title: "P" }] },
          { slug: "b", title: "B" },
          { slug: "c", title: "C" },
        ],
      },
    ],
    ...overrides,
  };
}

function roadmap(overrides: Partial<RoadmapSeed> = {}): RoadmapSeed {
  return {
    slug: "r",
    title: "R",
    nodes: [
      { topic: "s/sub/a", x: 0, y: 0 },
      { topic: "s/sub/b", x: 0, y: 140 },
      { topic: "s/sub/c", x: 0, y: 280 },
    ],
    edges: [
      ["s/sub/a", "s/sub/b"],
      ["s/sub/b", "s/sub/c"],
    ],
    ...overrides,
  };
}

const errorsFor = (s: SheetSeed[], r: RoadmapSeed[] = []) => validateSeed(s, r);

describe("validateSeed", () => {
  test("the committed seed data is valid", () => {
    expect(validateSeed(sheets, roadmaps)).toEqual([]);
  });

  test("a minimal valid sheet and roadmap pass", () => {
    expect(errorsFor([sheet()], [roadmap()])).toEqual([]);
  });

  test.each([
    "Upper",
    "with space",
    "trailing-",
    "-leading",
    "double--dash",
    "",
  ])("rejects invalid slug %p", (slug) => {
    expect(
      errorsFor([sheet({ slug })]).some((e) => e.includes("invalid slug")),
    ).toBe(true);
  });

  test("rejects duplicate sheet slugs", () => {
    expect(errorsFor([sheet(), sheet()])).toContain('sheet: duplicate "s"');
  });

  test("allows the same topic slug under different subjects", () => {
    const base = sheet();
    const subject = base.subjects[0]!;
    const twoSubjects = sheet({
      subjects: [subject, { ...subject, slug: "other" }],
    });
    expect(errorsFor([twoSubjects])).toEqual([]);
  });

  test("rejects duplicate problem slugs and resource links within a topic", () => {
    const s = sheet({
      subjects: [
        {
          slug: "sub",
          title: "Sub",
          description: "",
          topics: [
            {
              slug: "a",
              title: "A",
              problems: [
                { slug: "p", title: "P" },
                { slug: "p", title: "P again" },
              ],
              resources: [
                { title: "R1", link: "https://x.io/a", description: "" },
                { title: "R2", link: "https://x.io/a", description: "" },
              ],
            },
          ],
        },
      ],
    });
    const errors = errorsFor([s]);
    expect(errors).toContain('s/sub/a problems: duplicate "p"');
    expect(errors).toContain(
      's/sub/a resource links: duplicate "https://x.io/a"',
    );
  });

  test.each(["ftp://x.io", "javascript:alert(1)", "not a url"])(
    "rejects link %p",
    (link) => {
      const s = sheet({
        subjects: [
          {
            slug: "sub",
            title: "Sub",
            description: "",
            topics: [
              {
                slug: "a",
                title: "A",
                resources: [{ title: "R", link, description: "" }],
              },
            ],
          },
        ],
      });
      expect(
        errorsFor([s]).some((e) => e.startsWith(`s/sub/a resource "${link}"`)),
      ).toBe(true);
    },
  );

  test("problem links still accept any http(s) URL", () => {
    const s = sheet();
    s.subjects[0]!.topics[0]!.problems = [
      { slug: "p", title: "P", link: "ftp://x.io" },
    ];
    expect(errorsFor([s])).toContain('s/sub/a/p: invalid URL "ftp://x.io"');
  });
});

describe("resourceLinkProblem", () => {
  test.each([
    "https://www.youtube.com/watch?v=5WZl3MMT0Eg",
    "https://www.youtube.com/playlist?list=PLDV1Zeh2NRsDGO4--qE8yH72HFL1Km93P",
    "https://roadmap.sh/frontend",
    "https://www.theodinproject.com/paths/full-stack-javascript",
    "https://www.freecodecamp.org/learn/relational-database/",
    "https://overthewire.org/wargames/bandit/",
    "https://picoctf.org/",
  ])("accepts %s", (link) => {
    expect(resourceLinkProblem(link)).toBeNull();
  });

  test.each([
    [
      "https://en.wikipedia.org/wiki/Hash_table",
      "not an allowed resource host",
    ],
    [
      "https://cp-algorithms.com/graph/dijkstra.html",
      "not an allowed resource host",
    ],
    ["http://www.youtube.com/watch?v=5WZl3MMT0Eg", "must use https"],
    ["https://youtu.be/5WZl3MMT0Eg", "not an allowed resource host"],
    ["https://www.youtube.com/watch?v=5WZl3MMT0Eg&t=42", "watch?v=<id>"],
    ["https://www.youtube.com/watch?v=short", "watch?v=<id>"],
    ["https://www.youtube.com/playlist?list=PLx&si=abc", "playlist?list=<id>"],
    ["https://www.youtube.com/@NeetCode", "video or playlist"],
    ["not a url", "is not a URL"],
  ])("rejects %s", (link, reason) => {
    expect(resourceLinkProblem(link)).toContain(reason);
  });
});

describe("validateSeed roadmaps", () => {
  test("rejects roadmap nodes for unknown topics and duplicate nodes", () => {
    const errors = errorsFor(
      [sheet()],
      [
        roadmap({
          nodes: [
            { topic: "s/sub/a", x: 0, y: 0 },
            { topic: "s/sub/a", x: 1, y: 1 },
            { topic: "s/sub/missing", x: 0, y: 0 },
          ],
          edges: [],
        }),
      ],
    );
    expect(errors).toContain('r nodes: duplicate "s/sub/a"');
    expect(errors).toContain(
      'r: node references unknown topic "s/sub/missing"',
    );
  });

  test("rejects non-finite coordinates", () => {
    const r = roadmap({
      nodes: [{ topic: "s/sub/a", x: Number.NaN, y: 0 }],
      edges: [],
    });
    expect(errorsFor([sheet()], [r])).toContain(
      'r: node "s/sub/a" has non-numeric coordinates',
    );
  });

  test("rejects self-loops, duplicate edges and edges to non-nodes", () => {
    const errors = errorsFor(
      [sheet()],
      [
        roadmap({
          nodes: [
            { topic: "s/sub/a", x: 0, y: 0 },
            { topic: "s/sub/b", x: 0, y: 0 },
          ],
          edges: [
            ["s/sub/a", "s/sub/a"],
            ["s/sub/a", "s/sub/b"],
            ["s/sub/a", "s/sub/b"],
            ["s/sub/a", "s/sub/c"],
          ],
        }),
      ],
    );
    expect(errors.some((e) => e.endsWith("self-loop"))).toBe(true);
    expect(errors).toContain('r edges: duplicate "s/sub/a -> s/sub/b"');
    expect(
      errors.some((e) => e.endsWith("endpoint is not a node of this roadmap")),
    ).toBe(true);
  });

  test("rejects cycles", () => {
    const cyclic = roadmap({
      edges: [
        ["s/sub/a", "s/sub/b"],
        ["s/sub/b", "s/sub/c"],
        ["s/sub/c", "s/sub/a"],
      ],
    });
    expect(errorsFor([sheet()], [cyclic])).toContain(
      "r: edges contain a cycle",
    );
  });
});
