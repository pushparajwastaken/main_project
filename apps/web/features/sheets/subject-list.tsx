import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@repo/ui/components/accordion";
import type { SheetSubject } from "../../server/sheets";
import { countSheet } from "../../lib/sheet-stats";
import { SheetStats } from "./sheet-stats";
import { TopicSection } from "./topic-section";

/**
 * Subjects as collapsible sections (Base UI accordion: keyboard operable,
 * aria-expanded/aria-controls wired). Several can be open at once.
 * `defaultOpen` comes from `resolveOpenSubjects` (first subject, or `?open=`).
 */
export function SubjectList({
  subjects,
  defaultOpen,
}: {
  subjects: SheetSubject[];
  defaultOpen: string[];
}) {
  return (
    <Accordion
      multiple
      defaultValue={defaultOpen}
      className="overflow-hidden rounded-xl border bg-card"
    >
      {subjects.map((subject, i) => {
        const { topics, problems } = countSheet([subject]);
        return (
          <AccordionItem key={subject.id} value={subject.slug}>
            <AccordionTrigger className="items-center gap-3 rounded-none px-4 py-4 transition-colors hover:bg-muted/50 hover:no-underline sm:gap-4 sm:px-5">
              {/* Reserved slot: becomes a subject progress indicator. */}
              <span
                aria-hidden
                className="w-6 shrink-0 font-mono text-xs text-muted-foreground tabular-nums"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="grid min-w-0 flex-1 gap-0.5">
                <span className="text-base font-semibold tracking-tight">
                  {subject.title}
                </span>
                <span className="text-sm font-normal text-muted-foreground">
                  {subject.description}
                </span>
              </span>
              <SheetStats
                stats={{ topics, problems }}
                className="hidden shrink-0 sm:block"
              />
            </AccordionTrigger>
            <AccordionContent className="pb-0 [&_a]:no-underline">
              <div className="grid gap-6 border-t px-4 py-5 sm:pr-5 sm:pl-[3.75rem]">
                <SheetStats
                  stats={{ topics, problems }}
                  className="sm:hidden"
                />
                {subject.topics.map((topic) => (
                  <TopicSection key={topic.id} topic={topic} />
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}
