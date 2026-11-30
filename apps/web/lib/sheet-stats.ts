export type SheetStats = { subjects: number; topics: number; problems: number };

type CountableTopic =
  | { problems: unknown[] }
  | { _count: { problems: number } };

/**
 * Subject/topic/problem totals. Accepts either the full tree (problems loaded)
 * or the listing shape (`_count.problems`).
 */
export function countSheet(
  subjects: readonly { topics: readonly CountableTopic[] }[],
): SheetStats {
  let topics = 0;
  let problems = 0;
  for (const subject of subjects) {
    topics += subject.topics.length;
    for (const topic of subject.topics) {
      problems +=
        "problems" in topic ? topic.problems.length : topic._count.problems;
    }
  }
  return { subjects: subjects.length, topics, problems };
}
