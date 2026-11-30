import { describe, expect, test } from "bun:test";
import { countSheet } from "./sheet-stats";

describe("countSheet", () => {
  test("counts an empty sheet", () => {
    expect(countSheet([])).toEqual({ subjects: 0, topics: 0, problems: 0 });
  });

  test("counts loaded problems, including topics without problems", () => {
    const stats = countSheet([
      { topics: [{ problems: [1, 2, 3] }, { problems: [] }] },
      { topics: [{ problems: [1] }] },
    ]);
    expect(stats).toEqual({ subjects: 2, topics: 3, problems: 4 });
  });

  test("counts the listing shape via _count", () => {
    const stats = countSheet([
      { topics: [{ _count: { problems: 5 } }, { _count: { problems: 0 } }] },
    ]);
    expect(stats).toEqual({ subjects: 1, topics: 2, problems: 5 });
  });
});
