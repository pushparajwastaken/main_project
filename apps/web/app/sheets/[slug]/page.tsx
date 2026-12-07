import { ArrowLeftIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NoteDrawer } from "@/features/notes/note-drawer";
import { SheetProgressSummary } from "@/features/progress/sheet-progress-summary";
import { FilterEmptyState } from "@/features/sheets/filter-empty-state";
import {
  FilterResults,
  SheetFilterBar,
  SheetFilterProvider,
} from "@/features/sheets/sheet-filters";
import { SheetStats } from "@/features/sheets/sheet-stats";
import { SubjectList } from "@/features/sheets/subject-list";
import { buildAuthHref, SIGN_IN_PATH } from "@/lib/auth-routes";
import {
  DEFAULT_FILTERS,
  filterSheetSubjects,
  filtersHref,
  filtersKey,
  parseSheetFilters,
} from "@/lib/sheet-filters";
import { resolveOpenSubjects } from "@/lib/sheet-navigation";
import { countSheet } from "@/lib/sheet-stats";
import { getSavedIdsForSheet } from "@/server/bookmarks";
import { getNotedProblemIdsForSheet } from "@/server/notes";
import { getSheetProgressForUser } from "@/server/progress";
import { getSession } from "@/server/session";
import { getSheetBySlug } from "@/server/sheets";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: PageProps<"/sheets/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const sheet = await getSheetBySlug(slug);
  if (!sheet) return { title: "Sheet not found" };
  return { title: sheet.title, description: sheet.description };
}

export default async function SheetPage({
  params,
  searchParams,
}: PageProps<"/sheets/[slug]">) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  // Public content renders for everyone; progress is added only when signed in.
  const [sheet, session] = await Promise.all([
    getSheetBySlug(slug),
    getSession(),
  ]);
  if (!sheet) notFound();
  // Personal data (progress, bookmarks, which problems have notes) only for
  // signed-in users; each is loaded independently. Note text is fetched only
  // when a note is opened.
  const [viewer, saved, notes] = session
    ? await Promise.all([
        getSheetProgressForUser(session.user.id, sheet),
        getSavedIdsForSheet(session.user.id, sheet.id),
        getNotedProblemIdsForSheet(session.user.id, sheet.id),
      ])
    : [null, null, null];

  // Search and filters come from the URL. Completion/bookmark filters only
  // apply to signed-in users, using the progress and bookmarks loaded above.
  const filters = parseSheetFilters(query, { signedIn: Boolean(session) });
  const result = filterSheetSubjects(sheet.subjects, filters, {
    completedProblemIds: viewer?.snapshot.completedProblemIds,
    savedProblemIds: saved?.problemIds,
  });
  // While filtering, every subject with a match is expanded; otherwise the
  // first subject (or `?open=` from a roadmap deep link) is.
  const defaultOpen = result.active
    ? result.matchedSubjectSlugs
    : resolveOpenSubjects(
        sheet.subjects.map((subject) => subject.slug),
        query.open,
      );
  const pathname = `/sheets/${sheet.slug}`;

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-10 sm:px-6 sm:py-16">
      <header className="grid gap-4">
        <nav aria-label="Breadcrumb">
          <Link
            href="/sheets"
            className="inline-flex items-center gap-1.5 rounded-sm type-meta text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <ArrowLeftIcon aria-hidden className="size-3.5" />
            ~/sheets/<span className="text-foreground">{sheet.slug}</span>
          </Link>
        </nav>
        <div className="grid gap-3">
          <h1 className="type-heading-xl">{sheet.title}</h1>
          <p className="max-w-2xl type-body-lg text-muted-foreground">
            {sheet.description}
          </p>
        </div>
        <SheetStats stats={countSheet(sheet.subjects)} />
        <SheetProgressSummary
          progress={viewer?.progress ?? null}
          signInHref={buildAuthHref(SIGN_IN_PATH, `/sheets/${sheet.slug}`)}
        />
      </header>

      {sheet.subjects.length > 0 ? (
        <SheetFilterProvider>
          <div className="grid gap-4">
            <SheetFilterBar
              filters={filters}
              signedIn={Boolean(session)}
              matchCount={result.matchCount}
              totalCount={result.totalCount}
            />
            <FilterResults>
              {result.emptyReason ? (
                <FilterEmptyState
                  reason={result.emptyReason}
                  query={filters.q}
                  clearAllHref={filtersHref(pathname, query, DEFAULT_FILTERS)}
                  clearSearchHref={filtersHref(pathname, query, {
                    ...filters,
                    q: "",
                  })}
                />
              ) : (
                <SubjectList
                  // Remount when filters change so matching subjects open.
                  key={filtersKey(filters)}
                  subjects={result.subjects}
                  defaultOpen={defaultOpen}
                  viewer={viewer}
                  saved={saved}
                  notes={notes}
                  filter={result.active ? result : null}
                />
              )}
            </FilterResults>
          </div>
          {notes ? <NoteDrawer /> : null}
        </SheetFilterProvider>
      ) : (
        <p className="rounded-xl border border-dashed p-8 text-center type-body-sm text-muted-foreground">
          This sheet has no subjects yet.
        </p>
      )}
    </main>
  );
}
