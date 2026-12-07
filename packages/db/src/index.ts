import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

// Prisma 7's pg adapter uses node-postgres's defaults, which never time out: a
// database that stops answering would leave every request waiting forever.
const poolTimeouts = {
  // Give up opening a connection after 5s (Prisma 6's default connect timeout).
  connectionTimeoutMillis: 5_000,
  // Fail a query the server hasn't answered within 15s. Interactive
  // transactions already time out sooner (Prisma's 5s default).
  query_timeout: 15_000,
};

// The connection is opened lazily on the first query, so importing this module
// (e.g. during `next build`) does not require DATABASE_URL to be set.
function createPrismaClient(): PrismaClient {
  const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
    ...poolTimeouts,
  });
  return new PrismaClient({ adapter });
}

// Reuse one client across hot reloads in development.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma: PrismaClient =
  globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export * from "../generated/prisma/client";
