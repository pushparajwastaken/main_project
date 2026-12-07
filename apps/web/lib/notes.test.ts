import { describe, expect, test } from "bun:test";
import {
  NOTE_MAX_LENGTH,
  normalizeNote,
  noteLength,
  notePreview,
} from "./notes";

describe("noteLength", () => {
  test("counts characters (code points), not UTF-16 units", () => {
    expect(noteLength("")).toBe(0);
    expect(noteLength("abc")).toBe(3);
    expect(noteLength("é")).toBe(1);
    expect(noteLength("😀")).toBe(1); // "😀".length === 2
    expect(noteLength("O(n²) ✓")).toBe(7);
  });

  test("a note of exactly the limit is allowed; one more is not", () => {
    expect(noteLength("😀".repeat(NOTE_MAX_LENGTH))).toBe(NOTE_MAX_LENGTH);
    expect(noteLength("a".repeat(NOTE_MAX_LENGTH + 1))).toBe(
      NOTE_MAX_LENGTH + 1,
    );
  });
});

describe("normalizeNote", () => {
  test("trims surrounding whitespace but keeps inner formatting", () => {
    expect(normalizeNote("  two pointers\n\n  - left, right\t \n")).toBe(
      "two pointers\n\n  - left, right",
    );
  });

  test("whitespace-only text is empty", () => {
    expect(normalizeNote("")).toBe("");
    expect(normalizeNote(" \n\t\r\n ")).toBe("");
  });

  test("unifies line endings", () => {
    expect(normalizeNote("a\r\nb\rc")).toBe("a\nb\nc");
  });

  test("removes control characters Postgres can't store, keeps tabs/newlines", () => {
    expect(normalizeNote("a\u0000b\u0007c\td\ne\u007F")).toBe("abc\td\ne");
  });
});

describe("notePreview", () => {
  test("collapses whitespace into one line", () => {
    expect(notePreview("Use a hash map.\n\n  Time: O(n)")).toBe(
      "Use a hash map. Time: O(n)",
    );
  });

  test("short notes are unchanged; long ones are cut with an ellipsis", () => {
    expect(notePreview("short", 10)).toBe("short");
    expect(notePreview("abcdefghijk", 10)).toBe("abcdefghi…");
    expect(notePreview("abcd efgh ijkl", 10)).toBe("abcd efgh…");
    expect(Array.from(notePreview("😀".repeat(20), 10))).toHaveLength(10);
  });
});
