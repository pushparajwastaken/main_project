import { describe, expect, test } from "bun:test";
import {
  buildAuthHref,
  DEFAULT_SIGNED_IN_PATH,
  getPostAuthRedirect,
  SIGN_IN_PATH,
  SIGN_UP_PATH,
} from "./auth-routes";

describe("getPostAuthRedirect", () => {
  test("defaults to /dashboard", () => {
    expect(DEFAULT_SIGNED_IN_PATH).toBe("/dashboard");
    expect(getPostAuthRedirect(undefined)).toBe("/dashboard");
    expect(getPostAuthRedirect("")).toBe("/dashboard");
    expect(getPostAuthRedirect(["/sheets"])).toBe("/dashboard");
  });

  test("keeps safe same-origin paths", () => {
    expect(getPostAuthRedirect("/sheets/dsa?tab=1")).toBe("/sheets/dsa?tab=1");
  });

  test.each([
    "//evil.com",
    "https://evil.com",
    "/\\evil.com",
    "javascript:alert(1)",
  ])("rejects open redirect %p", (next) => {
    expect(getPostAuthRedirect(next)).toBe("/dashboard");
  });

  test.each(["/sign-in", "/sign-up", "/sign-in?next=/x", "/sign-up/extra"])(
    "never sends users back to auth page %p",
    (next) => {
      expect(getPostAuthRedirect(next)).toBe("/dashboard");
    },
  );

  test("does not treat look-alike paths as auth pages", () => {
    expect(getPostAuthRedirect("/sign-installer")).toBe("/sign-installer");
  });
});

describe("buildAuthHref", () => {
  test("omits next when it is the default or unsafe", () => {
    expect(buildAuthHref(SIGN_IN_PATH)).toBe("/sign-in");
    expect(buildAuthHref(SIGN_IN_PATH, "/dashboard")).toBe("/sign-in");
    expect(buildAuthHref(SIGN_UP_PATH, "https://evil.com")).toBe("/sign-up");
  });

  test("encodes a safe next", () => {
    expect(buildAuthHref(SIGN_IN_PATH, "/sheets/dsa?tab=1")).toBe(
      "/sign-in?next=%2Fsheets%2Fdsa%3Ftab%3D1",
    );
  });
});
