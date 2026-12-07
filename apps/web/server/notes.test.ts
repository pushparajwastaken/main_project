import { beforeEach, describe, expect, test } from "bun:test";
import {
  installServerMocks,
  prismaFake,
  resetPrismaFake,
} from "./test-helpers";

installServerMocks();
const { getNotedProblemIdsForSheet, listNotes } = await import("./notes");

beforeEach(() => {
  resetPrismaFake();
});

const topic = {
  id: "t1",
  slug: "two-pointers",
  title: "Two Pointers",
  subject: {
    slug: "arrays",
    title: "Arrays",
    sheet: { slug: "dsa-placement-sheet", title: "DSA Placement Sheet" },
  },
};

describe("getNotedProblemIdsForSheet", () => {
  test("returns the user's noted problem ids within the sheet", async () => {
    prismaFake.problemNote.findMany.mockImplementation(async () => [
      { problemId: "p1" },
      { problemId: "p3" },
    ]);
    const ids = await getNotedProblemIdsForSheet("user-1", "sheet-1");
    expect([...ids]).toEqual(["p1", "p3"]);
    expect(prismaFake.problemNote.findMany).toHaveBeenCalledWith({
      where: {
        userId: "user-1",
        problem: { topic: { subject: { sheetId: "sheet-1" } } },
      },
      select: { problemId: true },
    });
  });
});

describe("listNotes", () => {
  test("lists the user's notes newest-updated first, with context and a preview", async () => {
    const createdAt = new Date("2026-11-30T09:00:00Z");
    const updatedAt = new Date("2026-12-01T09:00:00Z");
    prismaFake.problemNote.findMany.mockImplementation(async () => [
      {
        id: "n1",
        content: "Sort first.\n\nThen move two pointers inward.",
        createdAt,
        updatedAt,
        problem: {
          id: "p1",
          title: "3Sum",
          link: "https://leetcode.com/problems/3sum/",
          difficulty: "MEDIUM",
          topic,
        },
      },
    ]);

    expect(await listNotes("user-1")).toEqual([
      {
        id: "n1",
        content: "Sort first.\n\nThen move two pointers inward.",
        preview: "Sort first. Then move two pointers inward.",
        createdAt,
        updatedAt,
        problem: {
          id: "p1",
          title: "3Sum",
          link: "https://leetcode.com/problems/3sum/",
          difficulty: "MEDIUM",
        },
        topic: { id: "t1", slug: "two-pointers", title: "Two Pointers" },
        subject: { slug: "arrays", title: "Arrays" },
        sheet: { slug: "dsa-placement-sheet", title: "DSA Placement Sheet" },
        href: "/sheets/dsa-placement-sheet?open=arrays#two-pointers",
      },
    ]);
    const [args] = prismaFake.problemNote.findMany.mock.calls[0] ?? [];
    expect(args).toMatchObject({
      where: { userId: "user-1" },
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    });
  });

  test("no notes is an empty list", async () => {
    expect(await listNotes("user-1")).toEqual([]);
  });
});
