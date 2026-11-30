const ORIGIN = "http://placedin.invalid";

function hasControlCharacter(value: string): boolean {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) return true;
  }
  return false;
}

/**
 * Returns `value` only if it is a same-origin relative path (e.g. from a
 * `?next=` query parameter after sign-in); otherwise `fallback`. Prevents open
 * redirects such as "//evil.com", "/\\evil.com" or "https://evil.com".
 */
export function getSafeRedirectPath(value: unknown, fallback = "/"): string {
  if (typeof value !== "string" || value.length === 0 || value.length > 2048)
    return fallback;
  // Must be a root-relative path; reject protocol-relative and backslash tricks
  // (browsers treat "\" like "/") and control characters.
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  if (value.includes("\\") || hasControlCharacter(value)) return fallback;

  try {
    const url = new URL(value, ORIGIN);
    if (url.origin !== ORIGIN) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
