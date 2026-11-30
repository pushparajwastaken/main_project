import { describe, expect, test } from "bun:test";
import { getSafeRedirectPath } from "./redirect";

describe("getSafeRedirectPath", () => {
  test.each([
    ["/", "/"],
    ["/sheets", "/sheets"],
    ["/sheets/dsa?tab=progress#top", "/sheets/dsa?tab=progress#top"],
    ["/a/../b", "/b"],
  ])("allows same-origin path %p", (input, expected) => {
    expect(getSafeRedirectPath(input)).toBe(expected);
  });

  test.each([
    "//evil.com",
    "//evil.com/path",
    "/\\evil.com",
    "\\\\evil.com",
    "https://evil.com",
    "http:evil.com",
    "javascript:alert(1)",
    "evil.com",
    "sheets",
    "/\t/evil.com",
    "/\n/evil.com",
    "",
  ])("rejects %p", (input) => {
    expect(getSafeRedirectPath(input)).toBe("/");
  });

  test("rejects non-strings and over-long values", () => {
    expect(getSafeRedirectPath(undefined)).toBe("/");
    expect(getSafeRedirectPath(null)).toBe("/");
    expect(getSafeRedirectPath(["/a"])).toBe("/");
    expect(getSafeRedirectPath(`/${"a".repeat(2048)}`)).toBe("/");
  });

  test("uses the provided fallback", () => {
    expect(getSafeRedirectPath("//evil.com", "/dashboard")).toBe("/dashboard");
  });
});
