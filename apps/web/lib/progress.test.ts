import { describe, expect, test } from "bun:test";
import {
  computeSheetProgress,
  computeTopicProgress,
  nextCompletedAt,
  percentOf,
  type ProgressSnapshot,
  type SheetTree,
} from "./progress";

const snap = (
  problems: string[] = [],
  studied: string[] = [],
): ProgressSnapshot => ({
  completedProblemIds: new Set(problems),
  studiedTopicIds: new Set(studied),
});

// arrays: t1 (p1, p2), t2 (p3)   reading: r1 (no problems)
const sheet: SheetTree = {
  id: "sheet",
  subjects: [
    {
      id: "arrays",
      topics: [
        { id: "t1", hasProblems: true, problemIds: ["p1", "p2"] },
        { id: "t2", hasProblems: true, problemIds: ["p3"] },
      ],
    },
    {
      id: "theory",
      topics: [{ id: "r1", hasProblems: false, problemIds: [] }],
    },
  ],
};

describe("topics with problems (derived)", () => {
  const topic = { id: "t1", hasProblems: true, problemIds: ["p1", "p2"] };

  test("not started → in progress → completed", () => {
    expect(computeTopicProgress(topic, snap()).state).toBe("not-started");
    expect(computeTopicProgress(topic, snap(["p1"]))).toMatchObject({
      state: "in-progress",
      done: 1,
      total: 2,
      percent: 50,
      isComplete: false,
    });
    expect(computeTopicProgress(topic, snap(["p1", "p2"]))).toMatchObject({
      state: "completed",
      isComplete: true,
      percent: 100,
    });
  });

  test("is not completed by a 'studied' mark — only by its problems", () => {
    expect(computeTopicProgress(topic, snap([], ["t1"])).isComplete).toBe(
      false,
    );
  });

  test("ignores problems from other topics", () => {
    expect(computeTopicProgress(topic, snap(["p3", "p9"])).done).toBe(0);
  });

  test("with no problems: nothing to do, never complete, not counted", () => {
    const empty = { id: "e", hasProblems: true, problemIds: [] };
    expect(computeTopicProgress(empty, snap([], ["e"]))).toMatchObject({
      isComplete: false,
      counts: false,
      total: 0,
      percent: 0,
      state: "not-started",
    });
  });
});

describe("reading topics (user-controlled)", () => {
  const reading = { id: "r1", hasProblems: false, problemIds: [] };

  test("complete exactly when marked as studied", () => {
    expect(computeTopicProgress(reading, snap())).toMatchObject({
      isComplete: false,
      done: 0,
      total: 1,
      counts: true,
    });
    expect(computeTopicProgress(reading, snap([], ["r1"]))).toMatchObject({
      isComplete: true,
      state: "completed",
    });
  });
});

describe("subjects and sheets (derived)", () => {
  test("nothing done", () => {
    const p = computeSheetProgress(sheet, snap());
    expect(p).toMatchObject({
      done: 0,
      total: 4,
      percent: 0,
      isComplete: false,
      state: "not-started",
    });
  });

  test("a subject completes when all its topics do", () => {
    const p = computeSheetProgress(sheet, snap(["p1", "p2", "p3"]));
    expect(p.subjects.get("arrays")).toMatchObject({
      isComplete: true,
      completedTopics: 2,
      countedTopics: 2,
    });
    expect(p.subjects.get("theory")?.isComplete).toBe(false);
    expect(p).toMatchObject({
      done: 3,
      total: 4,
      percent: 75,
      isComplete: false,
    });
  });

  test("the sheet completes when all subjects do", () => {
    const p = computeSheetProgress(sheet, snap(["p1", "p2", "p3"], ["r1"]));
    expect(p).toMatchObject({
      isComplete: true,
      percent: 100,
      completedSubjects: 2,
      countedSubjects: 2,
      state: "completed",
    });
  });

  test("unchecking one problem makes topic, subject and sheet incomplete", () => {
    const all = computeSheetProgress(sheet, snap(["p1", "p2", "p3"], ["r1"]));
    const after = computeSheetProgress(sheet, snap(["p1", "p3"], ["r1"]));
    expect(all.isComplete).toBe(true);
    expect(after.topics.get("t1")?.state).toBe("in-progress");
    expect(after.subjects.get("arrays")?.isComplete).toBe(false);
    expect(after.isComplete).toBe(false);
    expect(after.percent).toBe(75);
  });

  test("empty topics/subjects neither complete nor block their parent", () => {
    const withEmpties: SheetTree = {
      id: "s",
      subjects: [
        {
          id: "a",
          topics: [
            { id: "t", hasProblems: true, problemIds: ["p"] },
            { id: "empty", hasProblems: true, problemIds: [] },
          ],
        },
        { id: "no-topics", topics: [] },
      ],
    };
    const p = computeSheetProgress(withEmpties, snap(["p"]));
    expect(p.subjects.get("a")?.isComplete).toBe(true);
    expect(p.subjects.get("no-topics")).toMatchObject({
      isComplete: false,
      countedTopics: 0,
    });
    expect(p).toMatchObject({ isComplete: true, countedSubjects: 1 });
  });

  test("an empty sheet is never complete", () => {
    expect(
      computeSheetProgress({ id: "s", subjects: [] }, snap()),
    ).toMatchObject({ isComplete: false, percent: 0, total: 0 });
  });
});

describe("percentOf", () => {
  test("floors so only a full set reaches 100", () => {
    expect(percentOf(199, 200)).toBe(99);
    expect(percentOf(200, 200)).toBe(100);
    expect(percentOf(1, 3)).toBe(33);
    expect(percentOf(0, 0)).toBe(0);
  });
});

describe("nextCompletedAt", () => {
  const now = new Date("2026-11-30T12:00:00Z");
  const earlier = new Date("2026-11-01T08:00:00Z");

  test("stamps a new completion", () => {
    expect(nextCompletedAt(null, true, now)).toBe(now);
    expect(
      nextCompletedAt({ isCompleted: false, completedAt: null }, true, now),
    ).toBe(now);
  });

  test("keeps the original time when already complete (idempotent)", () => {
    expect(
      nextCompletedAt({ isCompleted: true, completedAt: earlier }, true, now),
    ).toBe(earlier);
  });

  test("clears it when incomplete", () => {
    expect(
      nextCompletedAt({ isCompleted: true, completedAt: earlier }, false, now),
    ).toBeNull();
    expect(nextCompletedAt(null, false, now)).toBeNull();
  });
});
