import { ArrowLeftIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SheetStats } from "@/features/sheets/sheet-stats";
import { SubjectList } from "@/features/sheets/subject-list";
import { resolveOpenSubjects } from "@/lib/sheet-navigation";
import { countSheet } from "@/lib/sheet-stats";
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
  const sheet = await getSheetBySlug(slug);
  if (!sheet) notFound();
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
        {/* Reserved: an overall progress bar sits on this row once progress exists. */}
        <SheetStats stats={countSheet(sheet.subjects)} />
      </header>

      {sheet.subjects.length > 0 ? (
        <SubjectList subjects={sheet.subjects} defaultOpen={defaultOpen} />
      ) : (
        <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          This sheet has no subjects yet.
        </p>
      )}
    </main>
  );
}
