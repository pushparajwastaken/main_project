import "server-only";
import { isAPIError } from "better-auth/api";

const INVALID_CREDENTIALS = "Incorrect email or password.";
const GENERIC = "Something went wrong. Please try again.";

const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: INVALID_CREDENTIALS,
  INVALID_PASSWORD: INVALID_CREDENTIALS,
  USER_NOT_FOUND: INVALID_CREDENTIALS,
  USER_ALREADY_EXISTS: "An account with this email already exists.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "An account with this email already exists.",
};

/**
 * Turns a Better Auth error into a message safe to show in the form. Never
 * echoes raw error text; unexpected errors are logged server-side only.
 */
export function getAuthErrorMessage(error: unknown): string {
  if (isAPIError(error)) {
    const code: unknown = error.body?.code;
    if (typeof code === "string" && code in MESSAGES) {
      return MESSAGES[code] ?? GENERIC;
    }
    if (error.status === "TOO_MANY_REQUESTS") {
      return "Too many attempts. Please wait a moment and try again.";
    }
  }
  console.error("[auth] unexpected error", error);
  return GENERIC;
}
