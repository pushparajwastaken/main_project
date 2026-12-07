# Main Project

A learning-roadmap and study-progress app. Learning **sheets** contain **subjects**, subjects contain **topics**, and topics have **problems** and **resources**. **Roadmaps** connect topics as a graph. Each user's progress is tracked per sheet, subject, topic and problem.

> Status: email + password sign-in and sign-up (Better Auth), public sheet and roadmap pages, sheet search and filters, progress tracking with a dashboard, bookmarks and private problem notes (both on `/saved`) are built. Content: DSA, Core CS, Java, Python, C++, Web Development and Cybersecurity sheets with video resources, and DSA, Frontend, Backend and Cybersecurity roadmaps. There is no email verification, password reset or admin area yet.

Want to add a video, a sheet or a roadmap? See [CONTRIBUTING.md](CONTRIBUTING.md).

## Stack

Bun · Turborepo · Next.js 16 (App Router) · React 19 · TypeScript (strict) · Prisma 7 + PostgreSQL · Better Auth · Zod · ESLint · Prettier

## Structure

```text
apps/
  web/                 Next.js app (port 3000)
    app/               Routes and layouts only — keep thin
    features/          Per-domain UI (sheets, roadmaps, progress, bookmarks, notes, auth)
    server/            Server-only data access and actions (uses @repo/db)
    lib/               Framework-agnostic helpers
packages/
  db/                  @repo/db — Prisma schema, migrations, shared client
    prisma/            schema.prisma, migrations/, seed.ts + seed/ (starter content)
    src/index.ts       Exports `prisma` client and generated types
  ui/                  @repo/ui — shadcn/ui components + Tailwind v4 theme
  eslint-config/       Shared ESLint configs
  typescript-config/   Shared tsconfig bases
```

## Getting started

```bash
bun install
cp .env.example .env     # repo root; set DATABASE_URL and BETTER_AUTH_SECRET
bun run db:migrate       # apply migrations to your local DB
bun run db:seed          # load the 7 starter sheets and 4 roadmaps
bun run dev              # http://localhost:3000
```

One `.env` at the repository root is shared by the Prisma CLI (`packages/db/prisma.config.ts`) and the Next.js app (`apps/web/next.config.js`), so both use the same `DATABASE_URL`. Variables already set in the shell take precedence.

| Variable             | Used by          | Purpose                                         |
| -------------------- | ---------------- | ----------------------------------------------- |
| `DATABASE_URL`       | Prisma, web app  | PostgreSQL connection string                    |
| `BETTER_AUTH_SECRET` | web app          | Signs session cookies/tokens (required in prod) |
| `BETTER_AUTH_URL`    | web app          | Public base URL, e.g. `http://localhost:3000`   |

## Commands

| Command               | What it does                                     |
| --------------------- | ------------------------------------------------ |
| `bun run dev`         | Start the web app (generates the Prisma client first) |
| `bun run build`       | Production build                                 |
| `bun run lint`        | ESLint across workspaces                         |
| `bun run check-types` | TypeScript checks across workspaces              |
| `bun run format`      | Prettier on `ts`, `tsx`, `md`                    |
| `bun run db:generate` | Generate the Prisma client                       |
| `bun run db:migrate`  | Create/apply migrations in development           |
| `bun run db:deploy`   | Apply committed migrations (deploy environments) |
| `bun run db:seed`     | Upsert starter content (idempotent; only removes resources no longer listed) |

Use `--filter=<workspace>` to target one workspace, e.g. `bun run dev --filter=web`.

## Data model notes

- **Ordering:** every content list is ordered by `position` (ascending). Seed data sets it from array order.
- **Identity:** sheets and roadmaps have globally unique slugs; subjects, topics and problems have slugs unique within their parent; resources are unique by link within a topic.
- **Deletes:** deleting a user removes their accounts, sessions, progress, bookmarks and notes. Deleting content cascades down the tree (and removes its progress), except that a topic used in a roadmap cannot be deleted until it is removed from the roadmap.
- **Roadmaps:** an edge must connect two nodes of the same roadmap (composite foreign keys), may not be duplicated, and may not be a self-loop (`CHECK` constraint).
- **Progress:** one row per user and entity. `completedAt` is set exactly when `isCompleted` is true (`CHECK` constraint). Topic and problem progress are set by the user; subject and sheet progress are derived and must be recomputed in the same transaction.
- **Bookmarks:** one row per user and saved problem or topic (exactly one target, `CHECK` constraint). Independent of progress.
- **Notes:** at most one private, plain-text note per user and problem, up to 2,000 characters (`VARCHAR(2000)`, never blank: `CHECK` constraint). Independent of bookmarks and progress; deleted with the user or the problem.
- **Auth:** tables follow Better Auth's core schema (`User`, `Session`, `Account`, `Verification`). `User.role` (`"user"` by default) is server-owned and reserved for a future admin area.
