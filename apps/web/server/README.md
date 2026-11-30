# server/

Server-only code: data access and server actions that use `prisma` from `@repo/db`.
Authorization and input validation are enforced here — never trust a client-supplied `userId`.
Files here start with `import "server-only";` so they can never be bundled into client code.

- `auth.ts` — Better Auth instance (`auth.api.getSession({ headers: await headers() })` reads the session).
