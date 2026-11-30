import { getSafeRedirectPath } from "./redirect";

export const SIGN_IN_PATH = "/sign-in";
export const SIGN_UP_PATH = "/sign-up";
/** Where users land after signing in or up when no valid `?next=` is given. */
export const DEFAULT_SIGNED_IN_PATH = "/dashboard";

const AUTH_PAGES = [SIGN_IN_PATH, SIGN_UP_PATH];

function isAuthPage(path: string): boolean {
  const pathname = path.split(/[?#]/, 1)[0] ?? path;
  return AUTH_PAGES.some(
    (page) => pathname === page || pathname.startsWith(`${page}/`),
  );
}

/**
 * Where to send a user after a successful sign-in/sign-up. Only same-origin
 * paths are honoured (see `getSafeRedirectPath`); auth pages are ignored so a
 * signed-in user never bounces back to /sign-in.
 */
export function getPostAuthRedirect(next: unknown): string {
  const target = getSafeRedirectPath(next, DEFAULT_SIGNED_IN_PATH);
  return isAuthPage(target) ? DEFAULT_SIGNED_IN_PATH : target;
}

/**
 * Link to an auth page that carries `next` along, e.g.
 * `/sign-in?next=%2Fdashboard`. Omits `next` when it is unsafe or the default.
 */
export function buildAuthHref(authPath: string, next?: unknown): string {
  const target = getPostAuthRedirect(next);
  if (target === DEFAULT_SIGNED_IN_PATH) return authPath;
  return `${authPath}?${new URLSearchParams({ next: target })}`;
}
