import "server-only";
import { prisma } from "@repo/db";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from "../lib/validation/auth";

/**
 * Better Auth server instance. Reads BETTER_AUTH_SECRET and BETTER_AUTH_URL
 * from the environment (see .env.example at the repo root).
 *
 * - Email/password sign-in; passwords are hashed by Better Auth (scrypt).
 * - Sessions are stored in the `Session` table and referenced by an httpOnly
 *   cookie, marked Secure in production.
 * - Social providers (e.g. Google) can be added under `socialProviders`; the
 *   Account table already has the fields they need.
 */
export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: PASSWORD_MIN_LENGTH,
    maxPasswordLength: PASSWORD_MAX_LENGTH,
    autoSignIn: true,
  },
  user: {
    additionalFields: {
      // Server-owned: `input: false` stops clients from setting it at sign-up.
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: false,
      },
    },
  },
  advanced: {
    // Let Prisma's @default(uuid()) generate ids, consistent with all other tables.
    database: { generateId: false },
  },
  // nextCookies must stay last so server actions can set auth cookies.
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
