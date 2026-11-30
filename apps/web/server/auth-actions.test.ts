import { beforeEach, describe, expect, spyOn, test } from "bun:test";
import { APIError } from "better-auth/api";
import {
  authApi,
  captureRedirect,
  formData,
  installAuthMocks,
  requestHeaders,
  resetAuthApi,
} from "./auth-test-helpers";

installAuthMocks();
const { signInAction, signOutAction, signUpAction } =
  await import("./auth-actions");

beforeEach(() => {
  resetAuthApi();
  spyOn(console, "error").mockImplementation(() => {});
});

describe("signInAction", () => {
  test("returns field errors without calling Better Auth", async () => {
    const state = await signInAction(
      {},
      formData({ email: "not-an-email", password: "" }),
    );
    expect(state.fieldErrors?.email).toBe("Enter a valid email address.");
    expect(state.fieldErrors?.password).toBe("Enter your password.");
    expect(state.values).toEqual({ email: "not-an-email" });
    expect(authApi.signInEmail).not.toHaveBeenCalled();
  });

  test("signs in with normalised email and redirects to /dashboard", async () => {
    const url = await captureRedirect(() =>
      signInAction(
        {},
        formData({ email: "  Ada@Example.com ", password: "hunter22!" }),
      ),
    );
    expect(url).toBe("/dashboard");
    expect(authApi.signInEmail).toHaveBeenCalledWith({
      body: { email: "ada@example.com", password: "hunter22!" },
      headers: requestHeaders,
    });
  });

  test("redirects to a safe next and ignores an unsafe one", async () => {
    const fields = { email: "ada@example.com", password: "pw" };
    expect(
      await captureRedirect(() =>
        signInAction({}, formData({ ...fields, next: "/sheets/dsa" })),
      ),
    ).toBe("/sheets/dsa");
    expect(
      await captureRedirect(() =>
        signInAction({}, formData({ ...fields, next: "https://evil.com" })),
      ),
    ).toBe("/dashboard");
  });

  test("maps wrong credentials to a generic message and never echoes the password", async () => {
    authApi.signInEmail.mockImplementation(async () => {
      throw APIError.from("UNAUTHORIZED", {
        code: "INVALID_EMAIL_OR_PASSWORD",
        message: "Invalid email or password",
      });
    });
    const state = await signInAction(
      {},
      formData({ email: "ada@example.com", password: "wrong-password" }),
    );
    expect(state).toEqual({
      formError: "Incorrect email or password.",
      values: { email: "ada@example.com" },
    });
    expect(JSON.stringify(state)).not.toContain("wrong-password");
  });

  test("hides unexpected errors behind a generic message", async () => {
    authApi.signInEmail.mockImplementation(async () => {
      throw new Error("connect ECONNREFUSED postgres://secret");
    });
    const state = await signInAction(
      {},
      formData({ email: "ada@example.com", password: "pw" }),
    );
    expect(state.formError).toBe("Something went wrong. Please try again.");
  });
});

describe("signUpAction", () => {
  const valid = {
    name: "Ada Lovelace",
    email: "Ada@Example.com",
    password: "correct horse",
    confirmPassword: "correct horse",
  };

  test("rejects mismatched passwords", async () => {
    const state = await signUpAction(
      {},
      formData({ ...valid, confirmPassword: "different" }),
    );
    expect(state.fieldErrors?.confirmPassword).toBe("Passwords do not match.");
    expect(authApi.signUpEmail).not.toHaveBeenCalled();
  });

  test("rejects short passwords", async () => {
    const state = await signUpAction(
      {},
      formData({ ...valid, password: "short", confirmPassword: "short" }),
    );
    expect(state.fieldErrors?.password).toBe(
      "Password must be at least 8 characters.",
    );
  });

  test("forwards only name, email and password (never role) and redirects", async () => {
    const url = await captureRedirect(() =>
      signUpAction({}, formData({ ...valid, role: "admin", next: "/sheets" })),
    );
    expect(url).toBe("/sheets");
    expect(authApi.signUpEmail).toHaveBeenCalledWith({
      body: {
        name: "Ada Lovelace",
        email: "ada@example.com",
        password: "correct horse",
      },
      headers: requestHeaders,
    });
  });

  test("defaults to /dashboard after sign-up", async () => {
    expect(await captureRedirect(() => signUpAction({}, formData(valid)))).toBe(
      "/dashboard",
    );
  });

  test("reports an existing account", async () => {
    authApi.signUpEmail.mockImplementation(async () => {
      throw APIError.from("UNPROCESSABLE_ENTITY", {
        code: "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL",
        message: "User already exists",
      });
    });
    const state = await signUpAction({}, formData(valid));
    expect(state).toEqual({
      formError: "An account with this email already exists.",
      values: { name: "Ada Lovelace", email: "Ada@Example.com" },
    });
  });
});

describe("signOutAction", () => {
  test("revokes the session and redirects to /sign-in", async () => {
    expect(await captureRedirect(() => signOutAction())).toBe("/sign-in");
    expect(authApi.signOut).toHaveBeenCalledWith({ headers: requestHeaders });
  });

  test("still redirects when there is no session to revoke", async () => {
    authApi.signOut.mockImplementation(async () => {
      throw APIError.from("BAD_REQUEST", {
        code: "FAILED_TO_GET_SESSION",
        message: "No session",
      });
    });
    expect(await captureRedirect(() => signOutAction())).toBe("/sign-in");
  });
});
