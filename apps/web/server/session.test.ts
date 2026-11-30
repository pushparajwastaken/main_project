import { beforeEach, describe, expect, test } from "bun:test";
import {
  authApi,
  captureRedirect,
  installAuthMocks,
  requestHeaders,
  resetAuthApi,
} from "./auth-test-helpers";

installAuthMocks();
const { getSession, redirectIfSignedIn, requireSession } =
  await import("./session");

const session = {
  user: { id: "u1", name: "Ada", email: "ada@example.com" },
  session: { id: "s1" },
};

beforeEach(resetAuthApi);

describe("getSession", () => {
  test("reads the session from the request headers", async () => {
    authApi.getSession.mockImplementation(async () => session);
    expect(await getSession()).toEqual(session as never);
    expect(authApi.getSession).toHaveBeenCalledWith({
      headers: requestHeaders,
    });
  });
});

describe("requireSession (route protection)", () => {
  test("redirects signed-out users to /sign-in", async () => {
    expect(await captureRedirect(() => requireSession("/dashboard"))).toBe(
      "/sign-in",
    );
  });

  test("carries a non-default return path as ?next=", async () => {
    expect(await captureRedirect(() => requireSession("/sheets/dsa"))).toBe(
      "/sign-in?next=%2Fsheets%2Fdsa",
    );
  });

  test("returns the session for signed-in users", async () => {
    authApi.getSession.mockImplementation(async () => session);
    expect(await requireSession("/dashboard")).toEqual(session as never);
  });
});

describe("redirectIfSignedIn (auth pages)", () => {
  test("lets signed-out users stay", async () => {
    await expect(redirectIfSignedIn("/sheets")).resolves.toBeUndefined();
  });

  test("sends signed-in users to /dashboard by default", async () => {
    authApi.getSession.mockImplementation(async () => session);
    expect(await captureRedirect(() => redirectIfSignedIn(undefined))).toBe(
      "/dashboard",
    );
  });

  test("honours a safe next and ignores an unsafe one", async () => {
    authApi.getSession.mockImplementation(async () => session);
    expect(await captureRedirect(() => redirectIfSignedIn("/sheets"))).toBe(
      "/sheets",
    );
    expect(await captureRedirect(() => redirectIfSignedIn("//evil.com"))).toBe(
      "/dashboard",
    );
  });
});
