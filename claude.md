# Claude Code Instructions — Main Project

## 1. Project overview

This repository is a **Bun + Turborepo monorepo** containing one Next.js application (`apps/web`) and shared packages. The Prisma schema indicates a learning-roadmap / study-progress domain: learning sheets contain subjects, subjects contain topics, topics may contain problems and resources, and roadmaps connect topics through nodes and edges. User progress is tracked at sheet, subject, topic, and problem level.

Treat that domain as the intended data model, **not proof that the complete product is implemented**. The web app currently has only a minimal placeholder home page. Do not claim or assume that authentication flows, APIs, dashboards, CRUD screens, or production workflows already exist unless you find them in the code.

## 2. Repository structure

```text
.
├── apps/
│   └── web/                 # Next.js application (port 3000)
│       ├── app/             # Routes and layouts only — keep thin
│       ├── features/        # Per-domain UI (sheets, roadmaps, progress, auth)
│       ├── server/          # Server-only data access/actions using @repo/db; authz lives here
│       └── lib/             # Framework-agnostic helpers
├── packages/
│   ├── db/                  # @repo/db: Prisma schema, migrations, shared client (src/index.ts)
│   ├── ui/                  # @repo/ui: shadcn/ui components (src/components), Tailwind theme (src/styles/globals.css), cn()
│   ├── eslint-config/       # Shared ESLint configurations
│   └── typescript-config/   # Shared TypeScript configurations
├── package.json             # Bun workspace and root scripts
├── bun.lock
├── turbo.json
└── README.md
```

Before changing code, inspect the relevant app/package and its existing conventions. Keep application-specific code in the appropriate `apps/*` directory and reusable code in `packages/*`.

## 3. Technology stack (verified from repository)

- **Package manager:** Bun (`packageManager: bun@1.3.14`)
- **Monorepo/task runner:** Turborepo 2.10
- **Web framework:** Next.js 16.2.0 (App Router)
- **UI runtime:** React 19.2
- **Language:** TypeScript 5.9, strict mode
- **Styling:** Tailwind CSS v4 + shadcn/ui (style `base-nova`, Base UI primitives, `next-themes` dark mode). Theme tokens live in `packages/ui/src/styles/globals.css`; CSS Modules are fine for one-off app styles
- **Typography:** Syne (display accent), Space Grotesk (UI/headings), Inter (body), JetBrains Mono (technical metadata, brand signature), all SIL OFL, loaded once in `apps/web/app/fonts.ts` via `next/font/google` (self-hosted at build). Type styles are the `type-*` utilities in `packages/ui/src/styles/typography.css`; rules, scale and licensing in `docs/typography.md`
- **Shared UI package:** `@repo/ui` (import as `@repo/ui/components/<name>`, `@repo/ui/lib/utils`)
- **Database ORM:** Prisma 7.8
- **Database provider:** PostgreSQL
- **Authentication:** Better Auth 1.7 (email/password; Prisma adapter) — server instance in `apps/web/server/auth.ts`
- **Validation:** Zod 4 (installed in `apps/web`)
- **Linting/formatting:** ESLint 9 and Prettier 3

Do not introduce another package manager or duplicate tooling without a concrete reason. Prefer Bun commands and preserve the existing workspace setup.

## 4. Useful commands

Run commands from the repository root unless stated otherwise.

```bash
# Install workspace dependencies
bun install

# Start all apps that expose a dev task
bun run dev

# Start only the main web app
bun run dev --filter=web

# Build all workspaces with build tasks
bun run build

# Lint all workspaces with lint tasks
bun run lint

# Type-check all workspaces with check-types tasks
bun run check-types

# Format TypeScript, TSX and Markdown files
bun run format

# Generate Prisma client
bun run db:generate

# Run local development migrations
bun run db:migrate

# Apply committed migrations (deployment environments)
bun run db:deploy

# Upsert starter content (idempotent; never deletes)
bun run db:seed
```

The root scripts delegate to Turborepo. A filtered command is preferred when working on one app/package. Check package scripts before assuming a task exists: `test` runs `bun test` in each workspace.

The web app runs on port **3000**. `dev`, `build` and `check-types` run `db:generate` first via Turborepo, so the Prisma client is always fresh.

## 5. Architecture and domain model

The current Prisma schema is the source of truth for persisted domain entities. Read `packages/db/prisma/schema.prisma` before making database changes.

### Learning content hierarchy

```text
Sheet
└── Subject
    └── Topic
        ├── Problem
        ├── Resource
        └── RoadmapNode (when included in a roadmap)

Roadmap
└── RoadmapNode ── references a Topic
    └── RoadmapEdge connects one node to another
```

### User and progress

- `User`, `Session`, `Account`, `Verification` follow Better Auth's core schema field names (e.g. `Account.providerId`/`accountId`; credential accounts use `providerId = "credential"`). Better Auth is configured with `generateId: false`, so ids come from Prisma's `@default(uuid())`. Do not rename these fields without updating the Better Auth config.
- `User.role` (`"user"` default) is server-owned (`input: false`) and reserved for a future admin area. Never let clients set it.
- Better Auth stores scrypt password hashes in `Account.password`; never select `password`/tokens into client-bound data.
- `UserSheetProgress`, `UserSubjectProgress`, `UserTopicProgress`, and `UserProblemProgress` store completion state and optional `completedAt` timestamps.
- Each progress model has a composite uniqueness constraint for `(userId, entityId)`. Preserve this invariant when implementing progress mutations.
- `Topic.hasProblems` is an explicit schema field; do not silently infer or remove it. The seed sets it to `problems.length > 0`.
- Content lists are ordered by `position` (non-unique). Slugs: `Sheet`/`Roadmap` globally unique; `Subject`/`Topic`/`Problem` unique within their parent; `Resource` unique by `(topicId, link)`.
- Deletes cascade from `User` to its auth, progress and bookmark rows, and down the content tree (deleting a problem/topic removes its bookmarks). `RoadmapNode → Topic` is `Restrict`.
- **Bookmarks** (`Bookmark`, migration `20261130173728_bookmarks`): one table for saved problems and topics. Exactly one of `problemId` / `topicId` is set (`Bookmark_exactly_one_target_check`); `@@unique([userId, problemId])` and `@@unique([userId, topicId])` allow one bookmark per user and target (NULLs are distinct in Postgres, so each index only constrains its own target type). Only `createdAt` (bookmarks are created or deleted, never updated). Subjects, sheets and resources are not bookmarkable.
- Bookmarks are independent of progress: bookmark code never reads or writes `User*Progress`, and progress code never touches `Bookmark`.
- `RoadmapEdge` carries `roadmapId`; composite FKs guarantee both endpoints are in that roadmap. A `CHECK` blocks self-loops.
- Progress `CHECK`: `completedAt IS NOT NULL` exactly when `isCompleted`.
- **Progress rules** (single implementation: `apps/web/lib/progress.ts`, shared by every read and the write path):
  - User-controlled records — the only ones users set directly: `UserProblemProgress` (check/uncheck a problem) and `UserTopicProgress` for **reading topics** (`hasProblems = false`, "Mark as studied").
  - Derived records — written only by the server: `UserTopicProgress` for topics with problems (complete exactly when all its problems are complete; no manual checkbox), `UserSubjectProgress` (all counted topics complete) and `UserSheetProgress` (all counted subjects complete).
  - Empty collections (a `hasProblems` topic with no problems, a subject with no countable topics, a sheet with no countable subjects) are never complete and do not count toward their parent.
  - Derived state is always recomputed from the user-controlled records (never from other derived rows) and written **in the same transaction** as the change, for the affected topic → subject → sheet chain. Unchecking propagates incompleteness upward.
  - Writes go through `applyProgressChange` in `apps/web/server/progress.ts`, which takes a per-(user, sheet) `pg_advisory_xact_lock` so concurrent toggles cannot lose updates. Re-applying a change is idempotent and keeps the original `completedAt`.
  - Completion means "the user marked it done", not mastery. No streaks/XP/gamification.
- `CHECK` constraints live only in migration SQL (Prisma does not model them); keep them when writing new migrations.
- `RoadmapNode.x` and `RoadmapNode.y` are currently strings. Do not change their types or interpretation without checking all consumers and planning a migration.

### Database conventions

- Prisma schema: `packages/db/prisma/schema.prisma`
- Prisma config: `packages/db/prisma.config.ts`
- Migrations: `packages/db/prisma/migrations/`
- Client output is configured at `packages/db/generated/prisma` (generated output should not be hand-edited).
- Env: one `.env` at the **repository root** (template: `.env.example`) is loaded by both `packages/db/prisma.config.ts` (dotenv) and `apps/web/next.config.js` (`@next/env`). Variables: `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`.
- Seed: `packages/db/prisma/seed.ts` with data in `prisma/seed/`. `bun prisma/seed.ts --dry-run` validates the data without a database. CI applies migrations and runs the seed twice against Postgres.
- Never commit secrets or real environment values. Use environment-variable names and update an example env file only if the repository adopts one.
- Do not edit historical migration files to represent a new schema change. Create a new migration and keep it consistent with `schema.prisma`.
- Before running a migration against any non-local database, verify the target environment and obtain explicit authorization.

## 6. Coding standards

### TypeScript

- Keep TypeScript strict; do not weaken compiler options to make an implementation pass.
- Avoid `any`. Prefer explicit domain types, inferred Prisma types, and narrow interfaces.
- Respect `noUncheckedIndexedAccess`; handle potentially missing array/object values.
- Keep functions small and responsibilities clear.
- Avoid unnecessary abstractions, speculative features, and broad refactors unrelated to the task.

### Next.js and React

- Use the App Router conventions already present under `apps/*/app`.
- Prefer Server Components by default. Add `"use client"` only for components that require browser APIs, local interactive state, effects, or event handlers.
- Keep client components focused; do not move an entire page to the client just to support one interactive element.
- Use semantic HTML, accessible labels, keyboard-operable controls, and appropriate loading/empty/error states.
- Style with Tailwind utilities and the shadcn theme tokens (`bg-background`, `text-muted-foreground`, ...); do not hard-code colours.
- Set type with the `type-*` utilities (`type-display-lg`, `type-heading-md`, `type-body-sm`, `type-meta`, `type-eyebrow`, ...), not raw `font-*`/`text-<size>`/`tracking-*` classes or new font-family declarations. Display (Syne, uppercase) is an accent for a few words only, never for paragraphs or learning content. Only commit fonts whose licence allows redistribution (LEMON MILK, for example, does not). Add shadcn components from `apps/web` with `bun x shadcn@latest add <component>` (monorepo mode writes them to `packages/ui/src/components`), and keep new deps for those components in `packages/ui/package.json`.
- For animation, interaction and UI craft, follow the Emil Kowalski skills in `.claude/skills/` (`emil-design-eng`, `animate`, `review-animations`, `pick-ui-library`, ...). Prefer libraries from `pick-ui-library` (Base UI, Sonner, motion, cmdk, ...) over hand-rolled widgets.
- Use `next/image` for optimized local/remote images where appropriate and configure remote sources explicitly if needed.
- Keep shared components generic and reusable inside `packages/ui`; keep product-specific components inside the relevant app.

### Data and security

- Validate and normalize untrusted input at the application boundary.
- Enforce authorization on the server for every user-owned resource. Never rely on hiding UI controls as authorization.
- Scope progress reads and writes to the authenticated user; never accept a trusted `userId` from an arbitrary client request without server-side verification.
- Use Prisma's parameterized query APIs. Do not construct raw SQL with interpolated user input.
- Handle missing records and uniqueness conflicts deliberately.
- Use transactions when a logical operation must update multiple related records atomically.
- Do not expose passwords, access tokens, refresh tokens, database URLs, or other secrets in client bundles, logs, or API responses.
- Do not invent authentication/session libraries or API route conventions. First inspect the current implementation and dependencies; if none exists, propose the smallest suitable design before adding a new system.

## 7. Working with the codebase

For every task:

1. Inspect the relevant files, package scripts, and existing call sites before editing.
2. Identify whether the change belongs in `apps/web` or a shared package.
3. Check the Prisma schema and migrations before changing persisted data structures.
4. Make the smallest coherent change; avoid unrelated formatting or generated-file churn.
5. Update types and all affected call sites together.
6. Run the narrowest relevant validation, then broader checks when practical:
   - `bun run check-types`
   - `bun run lint`
   - `bun run build`
7. Report exactly what was changed, which commands were run, and any checks that could not be completed.

If a command fails, inspect the actual error and fix the underlying issue. Do not claim a check passed if it was not run successfully.

## 8. Database change workflow

When changing Prisma models or relations:

1. Read the full schema and relevant existing migration history.
2. Check relation cardinality, deletion behavior, uniqueness constraints, and nullable fields.
3. Update `schema.prisma`.
4. Generate a migration for the intended environment using the package's configured Prisma workflow.
5. Review the generated SQL before applying it.
6. Regenerate the Prisma client.
7. Update application code and types that depend on the changed model.
8. Validate with type-checking and relevant runtime checks.

Do not use `db push` as a substitute for a reviewed migration workflow in a shared or production database.

## 9. Current repository limitations and cautions

The uploaded repository snapshot currently shows:

- `apps/docs` was removed; `apps/web` is the only app and renders a placeholder home page.
- `@repo/db` exports a singleton `prisma` client (Prisma 7 + `@prisma/adapter-pg`) and the generated types. Import it only from server code (`apps/web/server`).
- Better Auth is wired (`apps/web/server/auth.ts`, route `app/api/auth/[...all]/route.ts`). Email/password sign-in and sign-up live at `/sign-in` and `/sign-up` (server actions in `server/auth-actions.ts`); `/dashboard` is the protected landing page. Protect a page with `await requireSession("/path")` from `server/session.ts` (use `getSession()` to read optionally); post-auth redirects go through `getPostAuthRedirect` in `lib/auth-routes.ts`. No email verification, password reset or admin area yet.
- The shared UI package contains shadcn `accordion`, `badge`, `button`, `card`, `checkbox`, `input`, `label` and `sonner` (Toaster is mounted in the root layout). The theme adds `success`/`warning` colours and Emil's `--ease-out`/`--ease-in-out` curves (so `ease-out` utilities use the strong curve).
- The Prisma schema and SQL migrations define a learning-content and progress data model.
- On the maintainer's Windows machine, an Application Control policy blocks Bun's `.exe` shims in `node_modules/.bin`, so `bun run <script>` can fail with `bun: unknown error`. Invoke tools with `bun x <tool>` (e.g. `bun x tsc --noEmit`, `bun x next build`) as a workaround there. CI (Linux) is unaffected.
- Public learning content: `/sheets` (cards) and `/sheets/[slug]` (subjects as a Base UI accordion with topics, problems and resources), read via `server/sheets.ts` (`listSheets`, `getSheetBySlug`; per-request cached, ordered by `position`, never touches user data). Both routes are `force-dynamic` so builds need no database.
- Progress tracking: signed-in users get checkboxes (problems, reading topics), topic/subject/sheet progress on the sheet page, topic states on the roadmap, and overall/per-sheet/recent progress on `/dashboard`. Signed-out visitors see the same public pages without progress. Mutations are the server actions in `server/progress-actions.ts` (session-validated; ids validated with Zod).
- Public roadmaps: `/roadmaps` (cards) and `/roadmaps/[slug]` (server-rendered graph: nodes at the stored `RoadmapNode.x/y`, read as the node's top-left px and parsed in `lib/roadmap-graph.ts` without changing the stored strings; SVG edges behind; CSS-only `:has()` hover/focus highlighting). Below `md` the graph is replaced by a stage list (stage = longest prerequisite chain). Data via `server/roadmaps.ts`.
- Roadmap topics deep-link to `/sheets/<sheet>?open=<subject-slug>#<topic-slug>`; the sheet page expands that subject server-side (`lib/sheet-navigation.ts`) and topic sections use the topic slug as their DOM id, so topic slugs must stay unique within a sheet (covered by a test against the seed).
- Bookmarks: signed-in users save problems (row toggle) and topics (header toggle) on sheet pages; `/saved` (public route, redirects signed-out visitors to sign-in) lists Problems and Topics with sheet · subject · topic context, a link back (`?open=…#topic`) and remove; the dashboard shows the saved count. Logic lives in `server/bookmarks.ts` (`setBookmark` is idempotent: duplicate saves — including concurrent ones that hit the unique index — succeed with one row, removing a missing bookmark is a no-op, unknown targets are rejected); the only mutation is `setBookmarkAction` in `server/bookmark-actions.ts` (session-validated; `kind` ∈ problem|topic + UUID via Zod).
- Sheet search and filters: `/sheets/[slug]` reads `q` (problem title), `difficulty` (easy|medium|hard), `status` (completed|not-completed) and `saved` (saved|not-saved) from the URL; logic is `lib/sheet-filters.ts` (parse, serialise without defaults, filter, empty-state reason). Filtering runs on the server over the already-loaded sheet, progress and bookmarks (no extra queries). `status`/`saved` are ignored and hidden for signed-out visitors. While filtering, only matching problems show, subjects with matches expand, others are hidden, resources and reading-only topics are hidden, and original numbering is kept. The client bar (`features/sheets/sheet-filters.tsx`) updates the URL via `router.push/replace` (`scroll: false`), preserving other params such as `open`.
- No notes or admin features exist yet.
- `*.integration.test.ts` (progress, bookmarks) run only with `RUN_DB_TESTS=1` against a migrated, seeded Postgres: `RUN_DB_TESTS=1 bun test integration.test` in `apps/web` (CI runs this in the migrations job). Run them apart from the unit tests, which replace `@repo/db` with a fake.
- Tests use `bun test` (`bun run test` via Turborepo; `bun test` inside `apps/web` or `packages/db`). Server code is tested with module mocks from `apps/web/server/test-helpers.ts`.

These are observations about this snapshot. Re-check the repository before relying on them because the code may evolve. Do not create duplicate infrastructure if later commits have already introduced it.

## 10. Claude Code behavior

- Act as a careful senior engineer working in an existing monorepo, not as a greenfield code generator.
- Read files before modifying them; do not guess file names, exports, routes, or package capabilities.
- Preserve existing behavior unless the task explicitly asks to change it.
- Do not silently delete features, migrations, data, or configuration.
- Do not add dependencies when existing platform or workspace capabilities are sufficient.
- Do not run destructive commands, reset databases, rewrite Git history, or push commits unless explicitly requested.
- Do not modify `.env` files or reveal their contents. If configuration is missing, state the required variable names without exposing values.
- When requirements are ambiguous, ask one focused question or state a conservative assumption before proceeding.
- Prefer implementation plus verification over merely describing a solution, when the task asks for code changes.
- Keep documentation synchronized with actual behavior; never document planned functionality as already implemented.

## 11. Definition of done

A change is complete when:

- The requested behavior is implemented in the correct workspace.
- Types, error handling, and relevant edge cases are addressed.
- Existing conventions and database invariants are preserved.
- Relevant lint, type-check, build, or tests have been run and their results reported accurately.
- Documentation or migration artifacts are updated when required.
- No secrets, unrelated files, or generated artifacts have been accidentally committed.
