import { describe, expect, test } from "bun:test";
import { resolveOpenSubjects, topicAnchorId } from "./sheet-navigation";

describe("resolveOpenSubjects", () => {
  const subjects = ["arrays", "graphs", "dp"];

  test("opens the first subject by default", () => {
    expect(resolveOpenSubjects(subjects, undefined)).toEqual(["arrays"]);
  });

  test("opens the requested subject", () => {
    expect(resolveOpenSubjects(subjects, "graphs")).toEqual(["graphs"]);
  });

  test.each([["unknown"], [""], [["graphs"]], [42]])(
    "falls back to the first subject for %p",
    (open) => {
      expect(resolveOpenSubjects(subjects, open)).toEqual(["arrays"]);
    },
  );

  test("opens nothing on an empty sheet", () => {
    expect(resolveOpenSubjects([], "graphs")).toEqual([]);
  });
});

test("topic anchors are the topic slug", () => {
  expect(topicAnchorId("two-pointers")).toBe("two-pointers");
});
