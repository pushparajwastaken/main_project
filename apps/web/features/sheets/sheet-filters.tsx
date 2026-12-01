"use client";

import { Input } from "@repo/ui/components/input";
import { cn } from "@repo/ui/lib/utils";
import { SearchIcon, XIcon } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import {
  DEFAULT_FILTERS,
  filtersHref,
  isFiltering,
  normalizeQuery,
  type DifficultyFilter,
  type SavedFilter,
  type SheetFilters,
  type StatusFilter,
} from "../../lib/sheet-filters";

// Filters live in the URL (q, difficulty, status, saved). Changing one is a
// client-side navigation: the server re-renders the filtered sheet, the page
// never fully reloads, and back/forward, reload and sharing all just work.

type Navigate = (next: SheetFilters, mode?: "push" | "replace") => void;

const FilterContext = createContext<{
  navigate: Navigate;
  isPending: boolean;
} | null>(null);

function useFilterContext() {
  const context = useContext(FilterContext);
  if (!context)
    throw new Error("Sheet filter components need <SheetFilterProvider>");
  return context;
}

export function SheetFilterProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const navigate = useCallback<Navigate>(
    (next, mode = "push") => {
      // Keeps every other parameter (e.g. `open` from roadmap deep links).
      const href = filtersHref(
        pathname,
        new URLSearchParams(searchParams.toString()),
        next,
      );
      startTransition(() => {
        if (mode === "replace") router.replace(href, { scroll: false });
        else router.push(href, { scroll: false });
      });
    },
    [pathname, router, searchParams],
  );

  return (
    <FilterContext.Provider value={{ navigate, isPending }}>
      {children}
    </FilterContext.Provider>
  );
}

/** Wraps the results so they dim (and report busy) while new results load. */
export function FilterResults({ children }: { children: ReactNode }) {
  const { isPending } = useFilterContext();
  return (
    <div
      aria-busy={isPending}
      className={cn(
        "transition-opacity duration-150 ease-out",
        isPending && "opacity-60",
      )}
    >
      {children}
    </div>
  );
}

type Option<T extends string> = { value: T; label: string };

const DIFFICULTY_OPTIONS: Option<DifficultyFilter>[] = [
  { value: "all", label: "All" },
  { value: "EASY", label: "Easy" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HARD", label: "Hard" },
];
const STATUS_OPTIONS: Option<StatusFilter>[] = [
  { value: "all", label: "All" },
  { value: "completed", label: "Completed" },
  { value: "not-completed", label: "Not completed" },
];
const SAVED_OPTIONS: Option<SavedFilter>[] = [
  { value: "all", label: "All" },
  { value: "saved", label: "Saved" },
  { value: "not-saved", label: "Not saved" },
];

/**
 * A radio group styled as a segmented control: native radios, so arrow keys,
 * Tab and screen readers behave as expected.
 */
function SegmentedControl<T extends string>({
  legend,
  name,
  value,
  options,
  onChange,
}: {
  legend: string;
  name: string;
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="grid min-w-0 gap-1.5">
      <legend className="mb-1.5 type-eyebrow text-muted-foreground">
        {legend}
      </legend>
      {/* Options grow from their own width, so long labels never overflow. */}
      <div className="flex rounded-lg border bg-muted/40 p-0.5 sm:inline-flex">
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              "flex-auto cursor-pointer rounded-md px-2.5 py-2 text-center type-label whitespace-nowrap sm:py-1.5 text-muted-foreground transition-colors duration-150 ease-out select-none hover:text-foreground",
              "has-checked:bg-background has-checked:text-foreground has-checked:shadow-xs",
              "has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function chipLabels(filters: SheetFilters) {
  const chips: { key: keyof SheetFilters; label: string; name: string }[] = [];
  if (filters.q)
    chips.push({ key: "q", label: `“${filters.q}”`, name: "Search" });
  if (filters.difficulty !== "all") {
    const label = DIFFICULTY_OPTIONS.find(
      (o) => o.value === filters.difficulty,
    )?.label;
    chips.push({ key: "difficulty", label: label ?? "", name: "Difficulty" });
  }
  if (filters.status !== "all") {
    const label = STATUS_OPTIONS.find((o) => o.value === filters.status)?.label;
    chips.push({ key: "status", label: label ?? "", name: "Completion" });
  }
  if (filters.saved !== "all") {
    const label = SAVED_OPTIONS.find((o) => o.value === filters.saved)?.label;
    chips.push({ key: "saved", label: label ?? "", name: "Bookmark" });
  }
  return chips;
}

export function SheetFilterBar({
  filters,
  signedIn,
  matchCount,
  totalCount,
}: {
  /** Filters parsed from the URL on the server (the source of truth). */
  filters: SheetFilters;
  /** Completion and bookmark filters are shown to signed-in users only. */
  signedIn: boolean;
  matchCount: number;
  totalCount: number;
}) {
  const { navigate } = useFilterContext();
  const active = isFiltering(filters);

  // The search box is local state, debounced into the URL. `sentQuery` is the
  // last value this component wrote, so URL changes it didn't cause (back,
  // forward, clear) are copied into the box without clobbering typing.
  const [query, setQuery] = useState(filters.q);
  const sentQuery = useRef(filters.q);

  useEffect(() => {
    if (filters.q !== sentQuery.current) {
      sentQuery.current = filters.q;
      setQuery(filters.q);
    }
  }, [filters.q]);

  useEffect(() => {
    const next = normalizeQuery(query);
    if (next === sentQuery.current) return;
    const timer = setTimeout(() => {
      // Starting or clearing a search is a new history entry; refining one
      // replaces it, so Back doesn't step through every keystroke.
      const mode = sentQuery.current === "" || next === "" ? "push" : "replace";
      sentQuery.current = next;
      navigate({ ...filters, q: next }, mode);
    }, 300);
    return () => clearTimeout(timer);
  }, [query, filters, navigate]);

  const setFilter = <K extends keyof SheetFilters>(
    key: K,
    value: SheetFilters[K],
  ) => navigate({ ...filters, [key]: value });

  const clearAll = () => {
    sentQuery.current = "";
    setQuery("");
    navigate(DEFAULT_FILTERS);
  };

  const chips = chipLabels(filters);

  return (
    <section
      aria-label="Search and filter problems"
      className="grid gap-4 rounded-xl border bg-card p-4"
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div className="grid gap-1.5">
          <label
            htmlFor="problem-search"
            className="type-eyebrow text-muted-foreground"
          >
            Search problems
          </label>
          <div className="relative">
            <SearchIcon
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="problem-search"
              type="search"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              placeholder="e.g. two sum"
              maxLength={100}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape" && query) {
                  event.preventDefault();
                  setQuery("");
                }
              }}
              className="h-9 pl-8"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:flex sm:flex-wrap sm:items-end">
          <SegmentedControl
            legend="Difficulty"
            name="difficulty"
            value={filters.difficulty}
            options={DIFFICULTY_OPTIONS}
            onChange={(value) => setFilter("difficulty", value)}
          />
          {signedIn ? (
            <>
              <SegmentedControl
                legend="Completion"
                name="status"
                value={filters.status}
                options={STATUS_OPTIONS}
                onChange={(value) => setFilter("status", value)}
              />
              <SegmentedControl
                legend="Bookmark"
                name="saved"
                value={filters.saved}
                options={SAVED_OPTIONS}
                onChange={(value) => setFilter("saved", value)}
              />
            </>
          ) : null}
        </div>
      </div>

      {/* Announces the result count after each change (count only). */}
      <p aria-live="polite" className="sr-only">
        {active
          ? `${matchCount} of ${totalCount} problems match`
          : `${totalCount} problems`}
      </p>

      {active ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <>
            <p aria-hidden className="type-meta">
              <span className="text-foreground">{matchCount}</span>
              <span className="text-muted-foreground">
                {" "}
                of {totalCount} problems match
              </span>
            </p>
            <ul aria-label="Active filters" className="flex flex-wrap gap-1.5">
              {chips.map((chip) => (
                <li key={chip.key}>
                  <button
                    type="button"
                    aria-label={`Remove filter: ${chip.name} ${chip.label}`}
                    onClick={() => {
                      if (chip.key === "q") {
                        sentQuery.current = "";
                        setQuery("");
                      }
                      setFilter(chip.key, DEFAULT_FILTERS[chip.key]);
                    }}
                    className="inline-flex items-center gap-1 rounded-full border bg-muted/40 py-0.5 pr-1.5 pl-2.5 type-meta-sm text-foreground outline-none transition-colors duration-150 ease-out hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <span className="text-muted-foreground">{chip.name}:</span>
                    {chip.label}
                    <XIcon aria-hidden className="size-3" />
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={clearAll}
              className="ml-auto rounded-sm type-label text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              Clear all filters
            </button>
          </>
        </div>
      ) : null}
    </section>
  );
}
