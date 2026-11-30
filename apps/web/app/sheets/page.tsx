import type { Metadata } from "next";
import { SheetCard } from "@/features/sheets/sheet-card";
import { listSheets } from "@/server/sheets";

export const metadata: Metadata = {
  title: "Learning sheets",
  description: "Curated placement-prep sheets: DSA, core CS and more.",
};

// Content comes from the database at request time (no DB needed at build).
export const dynamic = "force-dynamic";

export default async function SheetsPage() {
  const sheets = await listSheets();

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-6 py-12 sm:py-16">
      <header className="grid gap-3">
        <p className="font-mono text-xs text-muted-foreground">~/sheets</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Learning sheets
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Structured, ordered practice for placements. Pick a sheet and work
          through it subject by subject.
        </p>
      </header>

      {sheets.length > 0 ? (
        <ul className="grid gap-4 md:grid-cols-2">
          {sheets.map((sheet) => (
            <li key={sheet.slug}>
              <SheetCard sheet={sheet} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          No sheets have been published yet.
        </p>
      )}
    </main>
  );
}
