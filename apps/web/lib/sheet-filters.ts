// Sheet problem search and filters: URL parsing/serialising and the filtering
// itself. Pure (no React, no database) so the server page, the client filter
// bar and the tests all share one implementation.
//
// URL parameters (defaults are never written to the URL):
//   q           search text, matched against problem titles
//   difficulty  easy | medium | hard
//   status      completed | not-completed   (signed-in users only)
//   saved       saved | not-saved           (signed-in users only)
// Other parameters (e.g. `open`, used by roadmap deep links) are preserved.

export type DifficultyLevel = "EASY" | "MEDIUM" | "HARD";
export type DifficultyFilter = "all" | DifficultyLevel;
export type StatusFilter = "all" | "completed" | "not-completed";
export type SavedFilter = "all" | "saved" | "not-saved";

export type SheetFilters = {
  q: string;
  difficulty: DifficultyFilter;
  status: StatusFilter;
  saved: SavedFilter;
};

export const DEFAULT_FILTERS: SheetFilters = {
  q: "",
  difficulty: "all",
  status: "all",
  saved: "all",
};

export const FILTER_PARAMS = ["q", "difficulty", "status", "saved"] as const;
export const MAX_QUERY_LENGTH = 100;

type ParamRecord = Record<string, string | string[] | undefined>;
export type ParamSource = URLSearchParams | ParamRecord;

function read(source: ParamSource, key: string): string | undefined {
  if (source instanceof URLSearchParams) return source.get(key) ?? undefined;
  const value = source[key];
  return Array.isArray(value) ? value[0] : value;
}

/** Collapses whitespace and caps the length; never throws on odd input. */
export function normalizeQuery(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, MAX_QUERY_LENGTH).trim();
}

const DIFFICULTY_VALUES: Record<string, DifficultyLevel> = {
  easy: "EASY",
  medium: "MEDIUM",
  hard: "HARD",
};

/**
 * Reads filters from URL parameters. Unknown values fall back to "all".
 * Completion and bookmark filters need the viewer's own data, so for
 * signed-out visitors they are always "all" — state is never simulated.
 */
export function parseSheetFilters(
  source: ParamSource,
  { signedIn }: { signedIn: boolean },
): SheetFilters {
  const difficulty =
    DIFFICULTY_VALUES[(read(source, "difficulty") ?? "").toLowerCase()] ??
    "all";
  const statusParam = (read(source, "status") ?? "").toLowerCase();
  const savedParam = (read(source, "saved") ?? "").toLowerCase();
  return {
    q: normalizeQuery(read(source, "q")),
    difficulty,
    status:
      signedIn &&
      (statusParam === "completed" || statusParam === "not-completed")
        ? statusParam
        : "all",
    saved:
      signedIn && (savedParam === "saved" || savedParam === "not-saved")
        ? savedParam
        : "all",
  };
}

export function isFiltering(filters: SheetFilters): boolean {
  return (
    filters.q !== "" ||
    filters.difficulty !== "all" ||
    filters.status !== "all" ||
    filters.saved !== "all"
  );
}

/** A stable string for the active filters ("" when none), e.g. for React keys. */
export function filtersKey(filters: SheetFilters): string {
  return withFilterParams(new URLSearchParams(), filters).toString();
}

/**
 * Current URL parameters with the filter parameters replaced by `filters`.
 * Defaults and empty values are removed; everything else is kept as is.
 */
export function withFilterParams(
  current: ParamSource,
  filters: SheetFilters,
): URLSearchParams {
  const next = new URLSearchParams();
  if (current instanceof URLSearchParams) {
    current.forEach((value, key) => next.append(key, value));
  } else {
    for (const [key, value] of Object.entries(current)) {
      for (const v of Array.isArray(value) ? value : [value]) {
        if (v !== undefined) next.append(key, v);
      }
    }
  }
  for (const key of FILTER_PARAMS) next.delete(key);

  const q = normalizeQuery(filters.q);
  if (q) next.set("q", q);
  if (filters.difficulty !== "all")
    next.set("difficulty", filters.difficulty.toLowerCase());
  if (filters.status !== "all") next.set("status", filters.status);
  if (filters.saved !== "all") next.set("saved", filters.saved);
  return next;
}

export function filtersHref(
  pathname: string,
  current: ParamSource,
  filters: SheetFilters,
): string {
  const query = withFilterParams(current, filters).toString();
  return query ? `${pathname}?${query}` : pathname;
}

// ─── Matching ────────────────────────────────────────────────────────────────

/** Lower-case, accent-free, punctuation as spaces: "Two-Sum II" → "two sum ii". */
function searchKey(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** Every search term must appear in the title (any order). */
export function matchesSearch(title: string, q: string): boolean {
  const terms = searchKey(q).split(" ").filter(Boolean);
  if (terms.length === 0) return true;
  const key = searchKey(title);
  return terms.every((term) => key.includes(term));
}

export type FilterableProblem = {
  id: string;
  title: string;
  difficulty: DifficultyLevel | null;
};

/** The viewer's own state. Absent for signed-out visitors. */
export type ViewerProblemState = {
  completedProblemIds?: ReadonlySet<string>;
  savedProblemIds?: ReadonlySet<string>;
};

export function problemMatches(
  problem: FilterableProblem,
  filters: SheetFilters,
  state: ViewerProblemState,
): boolean {
  if (!matchesSearch(problem.title, filters.q)) return false;
  if (filters.difficulty !== "all" && problem.difficulty !== filters.difficulty)
    return false;
  // Without the viewer's own data these filters do not apply (never guess).
  if (filters.status !== "all" && state.completedProblemIds) {
    const done = state.completedProblemIds.has(problem.id);
    if (done !== (filters.status === "completed")) return false;
  }
  if (filters.saved !== "all" && state.savedProblemIds) {
    const isSaved = state.savedProblemIds.has(problem.id);
    if (isSaved !== (filters.saved === "saved")) return false;
  }
  return true;
}

type FilterableTopic = {
  id: string;
  problems: readonly FilterableProblem[];
  resources: readonly unknown[];
};
type FilterableSubject = {
  id: string;
  slug: string;
  topics: readonly FilterableTopic[];
};

export type SheetFilterResult<S> = {
  active: boolean;
  /** Subjects to render: only matching problems, topics and subjects. */
  subjects: S[];
  matchCount: number;
  totalCount: number;
  /** Matches for the search text alone (to tell the two empty states apart). */
  searchOnlyCount: number;
  bySubject: ReadonlyMap<string, { matched: number; total: number }>;
  /** Original 1-based positions, so numbering survives filtering. */
  subjectNumbers: ReadonlyMap<string, number>;
  problemNumbers: ReadonlyMap<string, number>;
  /** Slugs of subjects with matches (expanded while filtering). */
  matchedSubjectSlugs: string[];
  emptyReason: "search" | "filters" | null;
};

/**
 * Filters a sheet's subjects. With no active filter everything is returned
 * unchanged. While filtering, only matching problems are kept; topics and
 * subjects without matches are dropped, and resources and reading-only topics
 * are hidden so the results stay focused on problems.
 */
export function filterSheetSubjects<S extends FilterableSubject>(
  subjects: readonly S[],
  filters: SheetFilters,
  state: ViewerProblemState = {},
): SheetFilterResult<S> {
  const active = isFiltering(filters);
  const subjectNumbers = new Map<string, number>();
  const problemNumbers = new Map<string, number>();
  const bySubject = new Map<string, { matched: number; total: number }>();
  const matchedSubjectSlugs: string[] = [];
  const kept: S[] = [];
  let matchCount = 0;
  let totalCount = 0;
  let searchOnlyCount = 0;

  subjects.forEach((subject, si) => {
    subjectNumbers.set(subject.id, si + 1);
    let subjectMatched = 0;
    let subjectTotal = 0;
    const topics: FilterableTopic[] = [];

    for (const topic of subject.topics) {
      const problems = topic.problems.filter((problem, pi) => {
        problemNumbers.set(problem.id, pi + 1);
        subjectTotal += 1;
        if (matchesSearch(problem.title, filters.q)) searchOnlyCount += 1;
        return problemMatches(problem, filters, state);
      });
      subjectMatched += problems.length;
      if (!active) topics.push(topic);
      else if (problems.length > 0)
        topics.push({ ...topic, problems, resources: [] });
    }

    matchCount += subjectMatched;
    totalCount += subjectTotal;
    bySubject.set(subject.id, { matched: subjectMatched, total: subjectTotal });
    if (!active) {
      kept.push(subject);
    } else if (subjectMatched > 0) {
      matchedSubjectSlugs.push(subject.slug);
      // Same shape as the input subject, with filtered topics.
      kept.push({ ...subject, topics } as S);
    }
  });

  return {
    active,
    subjects: kept,
    matchCount: active ? matchCount : totalCount,
    totalCount,
    searchOnlyCount,
    bySubject,
    subjectNumbers,
    problemNumbers,
    matchedSubjectSlugs,
    emptyReason:
      active && matchCount === 0
        ? filters.q !== "" && searchOnlyCount === 0
          ? "search"
          : "filters"
        : null,
  };
}
