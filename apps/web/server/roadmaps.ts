import "server-only";
import { prisma, type Prisma } from "@repo/db";
import { cache } from "react";
import type { RoadmapEdgeInput, RoadmapNodeInput } from "../lib/roadmap-graph";

// Public roadmap content. Like server/sheets.ts, nothing here reads user data.

const roadmapDetailSelect = {
  slug: true,
  title: true,
  description: true,
  // RoadmapNode/Edge have no `position`; id order keeps results stable and the
  // layout itself comes from the stored x/y coordinates.
  nodes: {
    orderBy: { id: "asc" },
    select: {
      id: true,
      x: true,
      y: true,
      topic: {
        select: {
          id: true,
          slug: true,
          title: true,
          _count: { select: { problems: true } },
          subject: {
            select: {
              slug: true,
              title: true,
              sheet: { select: { slug: true } },
            },
          },
        },
      },
    },
  },
  edges: {
    orderBy: { id: "asc" },
    select: { id: true, fromId: true, toId: true },
  },
} satisfies Prisma.RoadmapSelect;

export type RoadmapSummary = {
  slug: string;
  title: string;
  description: string | null;
  topicCount: number;
  edgeCount: number;
};

export type RoadmapDetail = {
  slug: string;
  title: string;
  description: string | null;
  nodes: RoadmapNodeInput[];
  edges: RoadmapEdgeInput[];
};

export const listRoadmaps = cache(async (): Promise<RoadmapSummary[]> => {
  const roadmaps = await prisma.roadmap.findMany({
    orderBy: [{ title: "asc" }, { id: "asc" }],
    select: {
      slug: true,
      title: true,
      description: true,
      _count: { select: { nodes: true, edges: true } },
    },
  });
  return roadmaps.map(({ _count, ...roadmap }) => ({
    ...roadmap,
    topicCount: _count.nodes,
    edgeCount: _count.edges,
  }));
});

/** One roadmap with its graph, or null for an unknown slug. */
export const getRoadmapBySlug = cache(
  async (slug: string): Promise<RoadmapDetail | null> => {
    const roadmap = await prisma.roadmap.findUnique({
      where: { slug },
      select: roadmapDetailSelect,
    });
    if (!roadmap) return null;
    return {
      slug: roadmap.slug,
      title: roadmap.title,
      description: roadmap.description,
      edges: roadmap.edges,
      nodes: roadmap.nodes.map(({ id, x, y, topic }) => ({
        id,
        x,
        y,
        topic: {
          id: topic.id,
          slug: topic.slug,
          title: topic.title,
          problemCount: topic._count.problems,
          subject: { slug: topic.subject.slug, title: topic.subject.title },
          sheetSlug: topic.subject.sheet.slug,
        },
      })),
    };
  },
);
