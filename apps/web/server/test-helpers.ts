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

const model = () => ({
  findMany: mock<Query>(async () => []),
  findUnique: mock<Query>(async () => null),
  findFirst: mock<Query>(async () => null),
  upsert: mock<Query>(async () => ({})),
  create: mock<Query>(async () => ({})),
  update: mock<Query>(async () => ({})),
  deleteMany: mock<Query>(async () => ({ count: 0 })),
  count: mock<Query>(async () => 0),
});

const models = {
  sheet: model(),
  roadmap: model(),
  topic: model(),
  problem: model(),
  userProblemProgress: model(),
  userTopicProgress: model(),
  userSubjectProgress: model(),
  userSheetProgress: model(),
  bookmark: model(),
  problemNote: model(),
};

/**
 * In-memory stand-in for the Prisma client. `$transaction(fn)` runs `fn` with
 * the same fake as the transaction client; `$executeRaw` records the advisory
 * lock call (its template values include the lock key).
 */
export const prismaFake = {
  ...models,
  $executeRaw: mock<
    (strings: TemplateStringsArray, ...values: unknown[]) => Promise<number>
  >(async () => 1),
  $transaction: mock(
    async <T>(fn: (tx: unknown) => Promise<T>): Promise<T> => fn(prismaFake),
  ),
};

/** Stand-in for Prisma's known request error (e.g. P2002 unique violation). */
export class FakeKnownRequestError extends Error {
  constructor(readonly code: string) {
    super(code);
  }
}

export const revalidatePathMock = mock<(path: string, type?: string) => void>(
  () => {},
);

export function resetPrismaFake() {
  for (const m of Object.values(models)) {
    m.findMany.mockReset();
    m.findMany.mockImplementation(async () => []);
    m.findUnique.mockReset();
    m.findUnique.mockImplementation(async () => null);
    m.upsert.mockReset();
    m.upsert.mockImplementation(async () => ({}));
    m.findFirst.mockReset();
    m.findFirst.mockImplementation(async () => null);
    m.create.mockReset();
    m.create.mockImplementation(async () => ({}));
    m.update.mockReset();
    m.update.mockImplementation(async () => ({}));
    m.deleteMany.mockReset();
    m.deleteMany.mockImplementation(async () => ({ count: 0 }));
    m.count.mockReset();
    m.count.mockImplementation(async () => 0);
  }
  prismaFake.$executeRaw.mockClear();
  prismaFake.$transaction.mockClear();
  revalidatePathMock.mockClear();
}

/** A signed-in session for page/action tests. */
export const signedInSession = {
  user: { id: "user-1", name: "Ada", email: "ada@example.com" },
  session: { id: "session-1" },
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
    // Client hooks used by imported client components (never rendered here).
    useRouter: () => ({ push: () => {}, replace: () => {} }),
    usePathname: () => "/",
    useSearchParams: () => new URLSearchParams(),
  }));
  mock.module("./auth", () => ({ auth: { api: authApi } }));
  mock.module("@repo/db", () => ({
    prisma: prismaFake,
    Prisma: { PrismaClientKnownRequestError: FakeKnownRequestError },
  }));
  mock.module("next/cache", () => ({ revalidatePath: revalidatePathMock }));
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
