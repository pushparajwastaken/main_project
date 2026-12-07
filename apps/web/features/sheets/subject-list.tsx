import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@repo/ui/components/accordion";
import { cn } from "@repo/ui/lib/utils";
import { CheckCircle2Icon } from "lucide-react";
import { countSheet } from "../../lib/sheet-stats";
import type { SavedIds } from "../../server/bookmarks";
import type { SheetViewerProgress } from "../../server/progress";
import type { SheetSubject } from "../../server/sheets";
import { ProgressMeter } from "../progress/progress-meter";
import { ProgressStatus } from "../progress/progress-status";
import { SheetStats } from "./sheet-stats";
import { TopicSection } from "./topic-section";

/** Present while search/filters are active (see lib/sheet-filters.ts). */
export type SubjectFilterInfo = {
  bySubject: ReadonlyMap<string, { matched: number; total: number }>;
  subjectNumbers: ReadonlyMap<string, number>;
  problemNumbers: ReadonlyMap<string, number>;
};

/**
 * Subjects as collapsible sections (Base UI accordion: keyboard operable,
 * aria-expanded/aria-controls wired). Several can be open at once.
 * `defaultOpen` comes from `resolveOpenSubjects` (first subject, or `?open=`).
 * With a signed-in `viewer`, each header shows that subject's progress.
 */
export function SubjectList({
  subjects,
  defaultOpen,
  viewer,
  saved,
  notes = null,
  filter = null,
}: {
  subjects: SheetSubject[];
  defaultOpen: string[];
  viewer: SheetViewerProgress | null;
  saved: SavedIds | null;
  /** Problems the signed-in user has a note on; null for visitors. */
  notes?: ReadonlySet<string> | null;
  filter?: SubjectFilterInfo | null;
}) {
  return (
    <Accordion
      multiple
      defaultValue={defaultOpen}
      className="overflow-hidden rounded-xl border bg-card"
    >
      {subjects.map((subject, i) => {
        const { topics, problems } = countSheet([subject]);
        const progress = viewer?.progress.subjects.get(subject.id);
        const number = filter?.subjectNumbers.get(subject.id) ?? i + 1;
        const matches = filter?.bySubject.get(subject.id);
        return (
          <AccordionItem key={subject.id} value={subject.slug}>
            <AccordionTrigger className="items-center gap-3 rounded-none px-4 py-4 transition-colors hover:bg-muted/50 hover:no-underline sm:gap-4 sm:px-5">
              <span className="flex w-6 shrink-0 justify-start">
                {progress?.isComplete ? (
                  <CheckCircle2Icon
                    aria-label="Subject completed"
                    className="size-4 text-success"
                  />
                ) : (
                  <span aria-hidden className="type-meta text-muted-foreground">
                    {String(number).padStart(2, "0")}
                  </span>
                )}
              </span>
              <span className="grid min-w-0 flex-1 gap-0.5">
                <span className="type-heading-md">{subject.title}</span>
                <span className="type-body-sm text-muted-foreground">
                  {subject.description}
                </span>
              </span>
              {matches ? (
                <span className="shrink-0 type-meta">
                  <span className="text-foreground">{matches.matched}</span>
                  <span className="text-muted-foreground">
                    {" "}
                    of {matches.total}
                  </span>
                  <span className="sr-only"> problems match</span>
                </span>
              ) : progress && progress.total > 0 ? (
                <span className="hidden w-28 shrink-0 gap-1.5 sm:grid">
                  <ProgressStatus
                    progress={progress}
                    className="justify-self-end"
                  />
                  <ProgressMeter
                    percent={progress.percent}
                    complete={progress.isComplete}
                    label={`${subject.title} progress`}
                  />
                </span>
              ) : (
                <SheetStats
                  stats={{ topics, problems }}
                  className="hidden shrink-0 sm:block"
                />
              )}
            </AccordionTrigger>
            <AccordionContent className="pb-0 [&_a]:no-underline">
              <div className="grid gap-6 border-t px-4 py-5 sm:pr-5 sm:pl-[3.75rem]">
                <div
                  className={cn("grid gap-2 sm:hidden", matches && "hidden")}
                >
                  <SheetStats stats={{ topics, problems }} />
                  {progress && progress.total > 0 ? (
                    <ProgressMeter
                      percent={progress.percent}
                      complete={progress.isComplete}
                      label={`${subject.title} progress`}
                    />
                  ) : null}
                </div>
                {subject.topics.map((topic) => (
                  <TopicSection
                    key={topic.id}
                    topic={topic}
                    subjectTitle={subject.title}
                    viewer={viewer}
                    saved={saved}
                    notes={notes}
                    problemNumbers={filter?.problemNumbers}
                  />
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}
