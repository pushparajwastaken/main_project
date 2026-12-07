import type { ProblemSeed, ResourceSeed } from "./types";

type Level = "EASY" | "MEDIUM" | "HARD";

/** LeetCode problem; the slug matches the LeetCode URL slug. */
export function lc(
  slug: string,
  title: string,
  difficulty: Level,
): ProblemSeed {
  return {
    slug,
    title,
    difficulty,
    link: `https://leetcode.com/problems/${slug}/`,
  };
}

/**
 * A YouTube video. `id` is the 11-character video id. Title it
 * "<Channel>: <what it covers>" so the source is clear on the page.
 */
export function video(
  title: string,
  id: string,
  description: string,
): ResourceSeed {
  return { title, link: `https://www.youtube.com/watch?v=${id}`, description };
}

/** A YouTube playlist, by its `list` id. */
export function playlist(
  title: string,
  listId: string,
  description: string,
): ResourceSeed {
  return {
    title,
    link: `https://www.youtube.com/playlist?list=${listId}`,
    description,
  };
}

/**
 * A free course or practice site (roadmap.sh, The Odin Project,
 * freeCodeCamp, OverTheWire, picoCTF). We link to it; we never copy its text.
 */
export function course(
  title: string,
  link: string,
  description: string,
): ResourceSeed {
  return { title, link, description };
}
