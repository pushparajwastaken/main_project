import { describe, expect, test } from "bun:test";
import { resourceKind } from "./resource-kind";

describe("resourceKind", () => {
  test.each([
    ["https://www.youtube.com/watch?v=5WZl3MMT0Eg", "video"],
    ["https://youtu.be/5WZl3MMT0Eg", "video"],
    [
      "https://www.youtube.com/playlist?list=PLDV1Zeh2NRsDGO4--qE8yH72HFL1Km93P",
      "playlist",
    ],
    ["https://overthewire.org/wargames/bandit/", "practice"],
    ["https://picoctf.org/", "practice"],
    ["https://roadmap.sh/frontend", "course"],
    ["https://www.theodinproject.com/paths/full-stack-javascript", "course"],
    ["https://www.freecodecamp.org/learn/relational-database/", "course"],
    ["not a url", "course"],
  ] as const)("%s is a %s", (link, kind) => {
    expect(resourceKind(link)).toBe(kind);
  });
});
