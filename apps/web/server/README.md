# server/

Server-only code: data access and server actions that use `prisma` from `@repo/db`.
Authorization and input validation are enforced here — never trust a client-supplied `userId`.
Files here start with `import "server-only";` so they can never be bundled into client code.

- `auth.ts` — Better Auth instance (`auth.api.getSession({ headers: await headers() })` reads the session).
- `session.ts` — `getSession()` (per-request cached), `requireSession(returnTo)` for protected pages, `redirectIfSignedIn(next)` for auth pages.
- `auth-actions.ts` — sign-in / sign-up / sign-out server actions used by `features/auth` forms.
- `auth-errors.ts` — maps Better Auth error codes to user-facing messages.
- `sheets.ts` — public learning content (`listSheets`, `getSheetBySlug`). No session, no progress tables.
- `test-helpers.ts` — shared `bun test` fakes for Next request APIs, Better Auth and Prisma.
- `roadmaps.ts` — public roadmaps (`listRoadmaps`, `getRoadmapBySlug`); layout is computed by `lib/roadmap-graph.ts`.
- `progress.ts` — progress reads (sheet, roadmap topics, dashboard) and `applyProgressChange` (transactional, advisory-locked writes). Rules live in `lib/progress.ts`.
- `progress-actions.ts` — `setProblemCompletion` / `setTopicStudied` server actions (session-validated).
- `bookmarks.ts` — saved problems/topics (`setBookmark`, `listBookmarks`, `countBookmarks`, `getSavedIdsForSheet`). Independent of progress.
- `bookmark-actions.ts` — `setBookmarkAction` server action (session-validated).
