// Test-only helpers: replace Next.js request APIs and the Better Auth instance
// with in-memory fakes so server code can be exercised under `bun test`.
import { mock } from "bun:test";

export class RedirectSignal extends Error {
  constructor(readonly url: string) {
    super(`redirect:${url}`);
  }
}

type ApiCall = (input: unknown) => Promise<unknown>;

export const requestHeaders = new Headers({ cookie: "test-session" });

export const authApi = {
  getSession: mock<ApiCall>(async () => null),
  signInEmail: mock<ApiCall>(async () => ({})),
  signUpEmail: mock<ApiCall>(async () => ({})),
  signOut: mock<ApiCall>(async () => ({})),
};

export function resetAuthApi() {
  authApi.getSession.mockReset();
  authApi.getSession.mockImplementation(async () => null);
  authApi.signInEmail.mockReset();
  authApi.signInEmail.mockImplementation(async () => ({}));
  authApi.signUpEmail.mockReset();
  authApi.signUpEmail.mockImplementation(async () => ({}));
  authApi.signOut.mockReset();
  authApi.signOut.mockImplementation(async () => ({}));
}

/** Must run before the module under test is imported. */
export function installAuthMocks() {
  mock.module("server-only", () => ({}));
  mock.module("next/headers", () => ({ headers: async () => requestHeaders }));
  mock.module("next/navigation", () => ({
    redirect: (url: string): never => {
      throw new RedirectSignal(url);
    },
  }));
  mock.module("./auth", () => ({ auth: { api: authApi } }));
}

/** Runs `fn` and returns the URL it redirected to (fails if it did not). */
export async function captureRedirect(fn: () => Promise<unknown>) {
  try {
    await fn();
  } catch (error) {
    if (error instanceof RedirectSignal) return error.url;
    throw error;
  }
  throw new Error("expected a redirect");
}

export function formData(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}
