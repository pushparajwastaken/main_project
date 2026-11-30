import type { SheetSummary } from "../../server/sheets";
import { ContentCard } from "../content/content-card";
import { SheetStats } from "./sheet-stats";

export function SheetCard({ sheet }: { sheet: SheetSummary }) {
  return (
    <ContentCard
      href={`/sheets/${sheet.slug}`}
      section="sheets"
      slug={sheet.slug}
      title={sheet.title}
      description={sheet.description}
      meta={<SheetStats stats={sheet.stats} />}
    />
  );
}
