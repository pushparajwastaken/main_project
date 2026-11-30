import type { RoadmapTopic } from "../../lib/roadmap-graph";

export function problemLabel(topic: RoadmapTopic): string {
  const n = topic.problemCount;
  return n === 0 ? "Reading" : `${n} problem${n === 1 ? "" : "s"}`;
}

/**
 * Topic titles for screen-reader text. Semicolons, not commas: titles such as
 * "Subsets, Permutations & Combinations" contain commas themselves.
 */
export function listTitles(topics: RoadmapTopic[]): string {
  return topics.map((topic) => topic.title).join("; ");
}
