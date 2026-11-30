/**
 * Which subjects start expanded on a sheet page. `?open=<subject-slug>` (used
 * by roadmap links) opens that subject so its topics are in the server HTML
 * and the browser's `#<topic-slug>` scroll can land on them. Anything else
 * falls back to opening the first subject.
 */
export function resolveOpenSubjects(
  subjectSlugs: readonly string[],
  open: unknown,
): string[] {
  if (typeof open === "string" && subjectSlugs.includes(open)) return [open];
  const first = subjectSlugs[0];
  return first ? [first] : [];
}

/** DOM id for a topic on its sheet page (the `#hash` roadmap links target). */
export function topicAnchorId(topicSlug: string): string {
  return topicSlug;
}
