import "server-only";
import { prisma, type Prisma } from "@repo/db";
import { cache } from "react";
import { countSheet, type SheetStats } from "../lib/sheet-stats";

// Public learning content. Nothing here reads user data, so these queries
// must never join progress tables or depend on the session.

/** Content lists are ordered by `position`; ties are broken by id. */
const byPosition = [{ position: "asc" }, { id: "asc" }] as const satisfies {
  position?: Prisma.SortOrder;
  id?: Prisma.SortOrder;
}[];

const sheetSummarySelect = {
  slug: true,
  title: true,
  description: true,
  subjects: {
    orderBy: byPosition,
    select: {
      topics: { select: { _count: { select: { problems: true } } } },
    },
  },
} satisfies Prisma.SheetSelect;

const sheetDetailSelect = {
  id: true,
  slug: true,
  title: true,
  description: true,
  subjects: {
    orderBy: byPosition,
    select: {
      id: true,
      slug: true,
      title: true,
      description: true,
      topics: {
        orderBy: byPosition,
        select: {
          id: true,
          slug: true,
          title: true,
          description: true,
          hasProblems: true,
          problems: {
            orderBy: byPosition,
            select: {
              id: true,
              slug: true,
              title: true,
              link: true,
              difficulty: true,
            },
          },
          resources: {
            orderBy: byPosition,
            select: { id: true, title: true, link: true, description: true },
          },
        },
      },
    },
  },
} satisfies Prisma.SheetSelect;

export type SheetDetail = Prisma.SheetGetPayload<{
  select: typeof sheetDetailSelect;
}>;
export type SheetSubject = SheetDetail["subjects"][number];
export type SheetTopic = SheetSubject["topics"][number];
export type SheetProblem = SheetTopic["problems"][number];

export type SheetSummary = {
  slug: string;
  title: string;
  description: string;
  stats: SheetStats;
};

/** All sheets in display order, with totals for the listing cards. */
export const listSheets = cache(async (): Promise<SheetSummary[]> => {
  const sheets = await prisma.sheet.findMany({
    orderBy: byPosition,
    select: sheetSummarySelect,
  });
  return sheets.map(({ subjects, ...sheet }) => ({
    ...sheet,
    stats: countSheet(subjects),
  }));
});

/**
 * One sheet with its full content tree, or null for an unknown slug.
 * Cached per request so the page and its metadata share one query.
 */
export const getSheetBySlug = cache(
  async (slug: string): Promise<SheetDetail | null> => {
    return prisma.sheet.findUnique({
      where: { slug },
      select: sheetDetailSelect,
    });
  },
);
