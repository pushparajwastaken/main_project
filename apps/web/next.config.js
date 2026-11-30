import { fileURLToPath } from "node:url";
import nextEnv from "@next/env";

// Load the monorepo's shared env files (repo-root .env, .env.local, ...) so the
// app uses the same DATABASE_URL as the Prisma CLI (see packages/db/prisma.config.ts).
// Next.js then also loads apps/web/.env* itself; values already set win.
nextEnv.loadEnvConfig(fileURLToPath(new URL("../..", import.meta.url)));

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@repo/ui"],
};

export default nextConfig;
