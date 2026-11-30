import { fileURLToPath } from "node:url";
import { config } from "dotenv";
import { defineConfig } from "prisma/config";

// The whole monorepo shares one env file at the repository root, so the Prisma
// CLI and the Next.js app (see apps/web/next.config.js) use the same
// DATABASE_URL. Variables already set in the environment (e.g. CI) win.
config({
  path: fileURLToPath(new URL("../../.env", import.meta.url)),
  quiet: true,
});

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "bun prisma/seed.ts",
  },
  datasource: {
    url: process.env["DATABASE_URL"],
  },
});
