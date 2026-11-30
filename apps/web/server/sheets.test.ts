import { beforeEach, describe, expect, test } from "bun:test";
import {
  installServerMocks,
  prismaFake,
  resetPrismaFake,
} from "./test-helpers";

installServerMocks();
const { getSheetBySlug, listSheets } = await import("./sheets");

beforeEach(resetPrismaFake);

type Args = { orderBy?: unknown; select?: Record<string, unknown> };

function lastArgs(fn: { mock: { calls: unknown[][] } }): Args {
  const call = fn.mock.calls.at(-1);
  if (!call) throw new Error("query was not called");
  return call[0] as Args;
}

const byPosition = [{ position: "asc" }, { id: "asc" }];

/** Walk a nested select and collect every relation's orderBy. */
function relationOrders(select: Record<string, unknown>, path = "sheet") {
  const found: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(select)) {
    if (value && typeof value === "object" && "select" in value) {
      const relation = value as Args;
      if ("orderBy" in relation) found[`${path}.${key}`] = relation.orderBy;
      Object.assign(
        found,
        relationOrders(relation.select ?? {}, `${path}.${key}`),
      );
    }
  }
  return found;
}

/** Every key selected anywhere in the query, to prove no user data leaks in. */
function selectedKeys(select: Record<string, unknown>): string[] {
  return Object.entries(select).flatMap(([key, value]) =>
    value && typeof value === "object" && "select" in value
      ? [key, ...selectedKeys((value as Args).select ?? {})]
      : [key],
  );
}

describe("listSheets", () => {
  test("orders sheets and subjects by position and adds totals", async () => {
    prismaFake.sheet.findMany.mockImplementation(async () => [
      {
        slug: "dsa",
        title: "DSA",
        description: "d",
        subjects: [
          {
            topics: [{ _count: { problems: 4 } }, { _count: { problems: 0 } }],
          },
        ],
      },
    ]);

    expect(await listSheets()).toEqual([
      {
        slug: "dsa",
        title: "DSA",
        description: "d",
        stats: { subjects: 1, topics: 2, problems: 4 },
      },
    ]);

    const args = lastArgs(prismaFake.sheet.findMany);
    expect(args.orderBy).toEqual(byPosition);
    expect(relationOrders(args.select ?? {})).toEqual({
      "sheet.subjects": byPosition,
    });
  });
});

describe("getSheetBySlug", () => {
  test("looks the sheet up by slug", async () => {
    await getSheetBySlug("dsa-placement-sheet");
    const args = lastArgs(prismaFake.sheet.findUnique) as Args & {
      where: unknown;
    };
    expect(args.where).toEqual({ slug: "dsa-placement-sheet" });
  });

  test("returns null for an unknown slug", async () => {
    expect(await getSheetBySlug("does-not-exist")).toBeNull();
  });

  test("orders every level of the content tree by position", async () => {
    await getSheetBySlug("dsa");
    const { select } = lastArgs(prismaFake.sheet.findUnique);
    expect(relationOrders(select ?? {})).toEqual({
      "sheet.subjects": byPosition,
      "sheet.subjects.topics": byPosition,
      "sheet.subjects.topics.problems": byPosition,
      "sheet.subjects.topics.resources": byPosition,
    });
  });

  test("never selects user-specific data", async () => {
    await getSheetBySlug("dsa");
    await listSheets();
    for (const fn of [prismaFake.sheet.findUnique, prismaFake.sheet.findMany]) {
      const keys = selectedKeys(lastArgs(fn).select ?? {});
      expect(keys.some((key) => /user|progress/i.test(key))).toBe(false);
    }
  });
});
