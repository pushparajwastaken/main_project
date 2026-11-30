import type { Difficulty } from "../../generated/prisma/client";

// Seed content is declared as ordered arrays: array index becomes `position`.
// Slugs are the stable identity used to upsert, so renaming a slug creates a
// new row instead of updating the old one.

export interface ProblemSeed {
  slug: string;
  title: string;
  link?: string;
  difficulty?: Difficulty;
}

export interface ResourceSeed {
  title: string;
  link: string;
  description: string;
}

export interface TopicSeed {
  slug: string;
  title: string;
  description?: string;
  problems?: ProblemSeed[];
  resources?: ResourceSeed[];
}

export interface SubjectSeed {
  slug: string;
  title: string;
  description: string;
  topics: TopicSeed[];
}

export interface SheetSeed {
  slug: string;
  title: string;
  description: string;
  subjects: SubjectSeed[];
}

/** Topic reference: "<sheetSlug>/<subjectSlug>/<topicSlug>". */
export type TopicPath = `${string}/${string}/${string}`;

export interface RoadmapNodeSeed {
  topic: TopicPath;
  x: number;
  y: number;
}

export interface RoadmapSeed {
  slug: string;
  title: string;
  description?: string;
  nodes: RoadmapNodeSeed[];
  /** Directed edges [from, to], both must be nodes of this roadmap. */
  edges: [TopicPath, TopicPath][];
}
