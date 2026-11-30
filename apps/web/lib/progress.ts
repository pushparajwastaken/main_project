// Progress rules — the single source of truth used by the sheet page, the
// dashboard, the roadmap AND the transactional write path (server/progress.ts).
//
// Units of work (what a user can tick):
//   • a problem                                   (user-controlled)
//   • a reading topic (hasProblems = false)       (user-controlled, "Mark as studied")
// Derived:
//   • topic with problems  — complete when all its problems are complete
//   • subject              — complete when all its counted topics are complete
//   • sheet                — complete when all its counted subjects are complete
//
// Empty collections: a topic with hasProblems = true but no problems, a subject
// with no countable topics, or a sheet with no countable subjects has nothing to
// do. It is never "complete" and is left out of its parent's rule, so it can
// neither complete nor block the parent.
//
// Completion means "the user marked it done", not mastery.

export type TopicTree = {
  id: string;
  hasProblems: boolean;
  problemIds: readonly string[];
};
export type SubjectTree = { id: string; topics: readonly TopicTree[] };
export type SheetTree = { id: string; subjects: readonly SubjectTree[] };

export type ProgressSnapshot = {
  completedProblemIds: ReadonlySet<string>;
  studiedTopicIds: ReadonlySet<string>;
};

export const EMPTY_SNAPSHOT: ProgressSnapshot = {
  completedProblemIds: new Set(),
  studiedTopicIds: new Set(),
};

export type ProgressState = "not-started" | "in-progress" | "completed";

export type ProgressCount = {
  /** Units done / total units (problems + reading topics) below this node. */
  done: number;
  total: number;
  /** 0–100, floored so 100 means everything is done. 0 when total is 0. */
  percent: number;
  isComplete: boolean;
  state: ProgressState;
};

export type TopicProgress = ProgressCount & {
  /** False when there is nothing to do (hasProblems but no problems). */
  counts: boolean;
};
export type SubjectProgress = ProgressCount & {
  completedTopics: number;
  countedTopics: number;
};
export type SheetProgress = ProgressCount & {
  completedSubjects: number;
  countedSubjects: number;
  subjects: ReadonlyMap<string, SubjectProgress>;
  topics: ReadonlyMap<string, TopicProgress>;
};

export function percentOf(done: number, total: number): number {
  return total === 0 ? 0 : Math.floor((done * 100) / total);
}

function stateOf(done: number, isComplete: boolean): ProgressState {
  if (isComplete) return "completed";
  return done > 0 ? "in-progress" : "not-started";
}

function count(
  done: number,
  total: number,
  isComplete: boolean,
): ProgressCount {
  return {
    done,
    total,
    percent: percentOf(done, total),
    isComplete,
    state: stateOf(done, isComplete),
  };
}

export function computeTopicProgress(
  topic: TopicTree,
  snapshot: ProgressSnapshot,
): TopicProgress {
  if (!topic.hasProblems) {
    const studied = snapshot.studiedTopicIds.has(topic.id);
    return { ...count(studied ? 1 : 0, 1, studied), counts: true };
  }
  const total = topic.problemIds.length;
  const done = topic.problemIds.filter((id) =>
    snapshot.completedProblemIds.has(id),
  ).length;
  return {
    ...count(done, total, total > 0 && done === total),
    counts: total > 0,
  };
}

export function computeSheetProgress(
  sheet: SheetTree,
  snapshot: ProgressSnapshot,
): SheetProgress {
  const topics = new Map<string, TopicProgress>();
  const subjects = new Map<string, SubjectProgress>();
  let done = 0;
  let total = 0;
  let countedSubjects = 0;
  let completedSubjects = 0;

  for (const subject of sheet.subjects) {
    let subjectDone = 0;
    let subjectTotal = 0;
    let countedTopics = 0;
    let completedTopics = 0;
    for (const topic of subject.topics) {
      const progress = computeTopicProgress(topic, snapshot);
      topics.set(topic.id, progress);
      subjectDone += progress.done;
      subjectTotal += progress.total;
      if (progress.counts) {
        countedTopics += 1;
        if (progress.isComplete) completedTopics += 1;
      }
    }
    const isComplete = countedTopics > 0 && completedTopics === countedTopics;
    subjects.set(subject.id, {
      ...count(subjectDone, subjectTotal, isComplete),
      completedTopics,
      countedTopics,
    });
    done += subjectDone;
    total += subjectTotal;
    if (countedTopics > 0) {
      countedSubjects += 1;
      if (isComplete) completedSubjects += 1;
    }
  }

  const isComplete =
    countedSubjects > 0 && completedSubjects === countedSubjects;
  return {
    ...count(done, total, isComplete),
    completedSubjects,
    countedSubjects,
    subjects,
    topics,
  };
}

/**
 * completedAt for a progress row moving to `isCompleted`: keep the original
 * timestamp when it was already complete (idempotent re-checks and recomputes),
 * stamp `now` on a new completion, clear it otherwise. Satisfies the DB CHECK
 * "completedAt IS NOT NULL exactly when isCompleted".
 */
export function nextCompletedAt(
  existing: { isCompleted: boolean; completedAt: Date | null } | null,
  isCompleted: boolean,
  now: Date,
): Date | null {
  if (!isCompleted) return null;
  if (existing?.isCompleted && existing.completedAt)
    return existing.completedAt;
  return now;
}

/** Shape any loaded sheet (ids + hasProblems + problem ids) into a SheetTree. */
export function toSheetTree(sheet: {
  id: string;
  subjects: readonly {
    id: string;
    topics: readonly {
      id: string;
      hasProblems: boolean;
      problems: readonly { id: string }[];
    }[];
  }[];
}): SheetTree {
  return {
    id: sheet.id,
    subjects: sheet.subjects.map((subject) => ({
      id: subject.id,
      topics: subject.topics.map((topic) => ({
        id: topic.id,
        hasProblems: topic.hasProblems,
        problemIds: topic.problems.map((problem) => problem.id),
      })),
    })),
  };
}
