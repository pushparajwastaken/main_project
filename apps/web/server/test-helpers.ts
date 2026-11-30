// Test-only helpers: replace Next.js request APIs, the Better Auth instance and
// the Prisma client with in-memory fakes so server code runs under `bun test`.
// Bun's module mocks are process-wide, so every server test shares these.
import { mock } from "bun:test";

export class RedirectSignal extends Error {
  constructor(readonly url: string) {
    super(`redirect:${url}`);
  }
}

export class NotFoundSignal extends Error {
  constructor() {
    super("notFound");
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

type Query = (args: unknown) => Promise<unknown>;

export const prismaFake = {
  sheet: {
    findMany: mock<Query>(async () => []),
    findUnique: mock<Query>(async () => null),
  },
  roadmap: {
    findMany: mock<Query>(async () => []),
    findUnique: mock<Query>(async () => null),
  },
};

export function resetPrismaFake() {
  for (const model of [prismaFake.sheet, prismaFake.roadmap]) {
    model.findMany.mockReset();
    model.findMany.mockImplementation(async () => []);
    model.findUnique.mockReset();
    model.findUnique.mockImplementation(async () => null);
  }
}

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
export function installServerMocks() {
  mock.module("server-only", () => ({}));
  mock.module("next/headers", () => ({ headers: async () => requestHeaders }));
  mock.module("next/navigation", () => ({
    redirect: (url: string): never => {
      throw new RedirectSignal(url);
    },
    notFound: (): never => {
      throw new NotFoundSignal();
    },
  }));
  mock.module("./auth", () => ({ auth: { api: authApi } }));
  mock.module("@repo/db", () => ({ prisma: prismaFake }));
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
