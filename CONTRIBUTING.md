# Contributing to PlacedIn

Thanks for helping. The easiest contributions are content: a better video, a
fixed link, a new topic, sheet or roadmap. Code changes are welcome too.

## Setup

1. Install [Bun](https://bun.sh) and Docker (for a local Postgres).
2. `bun install`
3. Copy `.env.example` to `.env` at the repository root and fill in the values.
4. `bun run db:migrate` and `bun run db:seed`
5. `bun run dev --filter=web`, then open <http://localhost:3000>

## Adding learning content

All sheets and roadmaps live in `packages/db/prisma/seed/`:

- `sheets.ts`: the DSA and Core CS sheets, and the list (and order) of all sheets.
- `content/*.ts`: the Java, Python, C++, Web Development and Cybersecurity sheets.
- `roadmaps.ts`: roadmaps. Each node points at a topic as
  `"<sheet>/<subject>/<topic>"`, and an edge means "learn this first".
- `helpers.ts`: `video()`, `playlist()`, `course()` and `lc()` (LeetCode problems).

Rules for resources:

- **Videos first.** Link YouTube videos or playlists as
  `https://www.youtube.com/watch?v=<id>` or
  `https://www.youtube.com/playlist?list=<id>`, without timestamps or tracking
  parameters. Title them `"<Channel>: <what it covers>"`.
- **No articles.** Besides YouTube, only roadmap.sh, The Odin Project,
  freeCodeCamp, OverTheWire and picoCTF are accepted. The seed validation
  rejects anything else.
- **Link, don't copy.** Write your own titles and descriptions. Do not paste
  text or roadmap structure from other sites (roadmap.sh's licence forbids it).
- Slugs are lowercase-with-dashes and are the row's identity: renaming one
  creates a new row. Topic slugs must be unique within a sheet.

Before opening a pull request, run from `packages/db`:

```bash
bun prisma/seed.ts --dry-run          # validates the data, no database needed
bun test prisma/seed                  # seed validation tests
bun prisma/seed/check-links.ts --all  # every link is live; prints each video's real title and channel
```

Check that the printed channel and title match what you wrote.

## Code changes

Read `CLAUDE.md` for the architecture and conventions. Before a pull request:

```bash
bun run check-types
bun run lint
bun run test
bun run build
```
