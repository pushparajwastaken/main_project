// Problem notes are plain text, at most NOTE_MAX_LENGTH characters. The editor
// (live counter) and the server (validation) share these helpers, so both
// count and clean text the same way. The database enforces the same limit with
// VARCHAR(2000).

export const NOTE_MAX_LENGTH = 2000;

/**
 * Length in characters as Postgres counts them (Unicode code points), so "é"
 * and "😀" each count once — unlike `string.length`, which counts UTF-16 units.
 */
export function noteLength(text: string): number {
  return Array.from(text).length;
}

/**
 * The stored form of a note: line endings unified to "\n", control characters
 * other than tab and newline removed (Postgres can't store NUL), and
 * surrounding whitespace trimmed. An empty result means "no note".
 */
export function normalizeNote(text: string): string {
  return (
    text
      .replace(/\r\n?/g, "\n")
      // eslint-disable-next-line no-control-regex -- stripping them is the point
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
      .trim()
  );
}

/** A one-line excerpt for lists: whitespace collapsed, cut at `max` characters. */
export function notePreview(content: string, max = 160): string {
  const flat = content.replace(/\s+/g, " ").trim();
  const chars = Array.from(flat);
  if (chars.length <= max) return flat;
  return `${chars
    .slice(0, max - 1)
    .join("")
    .trimEnd()}…`;
}
