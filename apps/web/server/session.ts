import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import {
  buildAuthHref,
  getPostAuthRedirect,
  SIGN_IN_PATH,
} from "../lib/auth-routes";
import { auth, type Session } from "./auth";

/**
 * The current user's session, or null when signed out. Validated against the
 * `Session` table by Better Auth; deduplicated per request.
 */
export const getSession = cache(async (): Promise<Session | null> => {
  return auth.api.getSession({ headers: await headers() });
});

/**
 * Server-side guard for protected pages. Redirects signed-out users to
 * /sign-in with `returnTo` as `?next=` so they come back after signing in.
 */
export async function requireSession(returnTo: string): Promise<Session> {
  const session = await getSession();
  if (!session) redirect(buildAuthHref(SIGN_IN_PATH, returnTo));
  return session;
}

/** For /sign-in and /sign-up: send already signed-in users onward. */
export async function redirectIfSignedIn(next: unknown): Promise<void> {
  const session = await getSession();
  if (session) redirect(getPostAuthRedirect(next));
}
