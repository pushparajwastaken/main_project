import { beforeEach, describe, expect, test } from "bun:test";
import {
  installServerMocks,
  prismaFake,
  resetPrismaFake,
} from "./test-helpers";

installServerMocks();
const { getRoadmapBySlug, listRoadmaps } = await import("./roadmaps");

beforeEach(resetPrismaFake);

function lastArgs(fn: { mock: { calls: unknown[][] } }) {
  const call = fn.mock.calls.at(-1);
  if (!call) throw new Error("query was not called");
  return call[0] as { where?: unknown; select?: Record<string, unknown> };
}

function selectedKeys(select: Record<string, unknown>): string[] {
  return Object.entries(select).flatMap(([key, value]) =>
    value && typeof value === "object" && "select" in value
      ? [
          key,
          ...selectedKeys(
            (value as { select: Record<string, unknown> }).select,
          ),
        ]
      : [key],
  );
}

describe("listRoadmaps", () => {
  test("maps node/edge counts", async () => {
    prismaFake.roadmap.findMany.mockImplementation(async () => [
      {
        slug: "dsa-roadmap",
        title: "DSA Roadmap",
        description: null,
        _count: { nodes: 17, edges: 17 },
      },
    ]);
    expect(await listRoadmaps()).toEqual([
      {
        slug: "dsa-roadmap",
        title: "DSA Roadmap",
        description: null,
        topicCount: 17,
        edgeCount: 17,
      },
    ]);
  });
});

describe("getRoadmapBySlug", () => {
  test("returns null for an unknown slug", async () => {
    expect(await getRoadmapBySlug("nope")).toBeNull();
    expect(lastArgs(prismaFake.roadmap.findUnique).where).toEqual({
      slug: "nope",
    });
  });

  test("flattens topic data and keeps x/y as stored strings", async () => {
    prismaFake.roadmap.findUnique.mockImplementation(async () => ({
      slug: "dsa-roadmap",
      title: "DSA Roadmap",
      description: "d",
      edges: [{ id: "e1", fromId: "n1", toId: "n2" }],
      nodes: [
        {
          id: "n1",
          x: "480",
          y: "0",
          topic: {
            id: "t1",
            slug: "array-basics",
            title: "Array Basics",
            _count: { problems: 4 },
            subject: {
              slug: "arrays-and-hashing",
              title: "Arrays & Hashing",
              sheet: { slug: "dsa-placement-sheet" },
            },
          },
        },
      ],
    }));
    const roadmap = await getRoadmapBySlug("dsa-roadmap");
    expect(roadmap?.edges).toEqual([{ id: "e1", fromId: "n1", toId: "n2" }]);
    expect(roadmap?.nodes).toEqual([
      {
        id: "n1",
        x: "480",
        y: "0",
        topic: {
          id: "t1",
          slug: "array-basics",
          title: "Array Basics",
          problemCount: 4,
          subject: { slug: "arrays-and-hashing", title: "Arrays & Hashing" },
          sheetSlug: "dsa-placement-sheet",
        },
      },
    ]);
  });

  test("never selects user-specific data", async () => {
    await getRoadmapBySlug("dsa-roadmap");
    await listRoadmaps();
    for (const fn of [
      prismaFake.roadmap.findUnique,
      prismaFake.roadmap.findMany,
    ]) {
      const keys = selectedKeys(lastArgs(fn).select ?? {});
      expect(keys.some((key) => /user|progress/i.test(key))).toBe(false);
    }
  });
});
