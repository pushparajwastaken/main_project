import { ArrowLeftIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SheetProgressSummary } from "@/features/progress/sheet-progress-summary";
import { SheetStats } from "@/features/sheets/sheet-stats";
import { SubjectList } from "@/features/sheets/subject-list";
import { buildAuthHref, SIGN_IN_PATH } from "@/lib/auth-routes";
import { resolveOpenSubjects } from "@/lib/sheet-navigation";
import { countSheet } from "@/lib/sheet-stats";
import { getSavedIdsForSheet } from "@/server/bookmarks";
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
  const [{ slug }, { open }] = await Promise.all([params, searchParams]);
  // Public content renders for everyone; progress is added only when signed in.
  const [sheet, session] = await Promise.all([
    getSheetBySlug(slug),
    getSession(),
  ]);
  if (!sheet) notFound();
  // Personal data (progress, bookmarks) only for signed-in users; the two are
  // loaded independently.
  const [viewer, saved] = session
    ? await Promise.all([
        getSheetProgressForUser(session.user.id, sheet),
        getSavedIdsForSheet(session.user.id, sheet.id),
      ])
    : [null, null];
  const defaultOpen = resolveOpenSubjects(
    sheet.subjects.map((subject) => subject.slug),
    open,
  );

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-10 sm:px-6 sm:py-16">
      <header className="grid gap-4">
        <nav aria-label="Breadcrumb">
          <Link
            href="/sheets"
            className="inline-flex items-center gap-1.5 rounded-sm font-mono text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <ArrowLeftIcon aria-hidden className="size-3.5" />
            ~/sheets/<span className="text-foreground">{sheet.slug}</span>
          </Link>
        </nav>
        <div className="grid gap-3">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {sheet.title}
          </h1>
          <p className="max-w-2xl text-muted-foreground">{sheet.description}</p>
        </div>
        <SheetStats stats={countSheet(sheet.subjects)} />
        <SheetProgressSummary
          progress={viewer?.progress ?? null}
          signInHref={buildAuthHref(SIGN_IN_PATH, `/sheets/${sheet.slug}`)}
        />
      </header>

      {sheet.subjects.length > 0 ? (
        <SubjectList
          subjects={sheet.subjects}
          defaultOpen={defaultOpen}
          viewer={viewer}
          saved={saved}
        />
      ) : (
        <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          This sheet has no subjects yet.
        </p>
      )}
    </main>
  );
}
