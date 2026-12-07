import { badgeVariants } from "@repo/ui/components/badge";
import { cn } from "@repo/ui/lib/utils";
import { BookOpenIcon } from "lucide-react";
import { RESOURCE_KIND_LABEL, resourceKind } from "../../lib/resource-kind";
import { topicAnchorId } from "../../lib/sheet-navigation";
import type { SavedIds } from "../../server/bookmarks";
import type { SheetViewerProgress } from "../../server/progress";
import { BookmarkToggle } from "../bookmarks/bookmark-toggle";
import { NoteTrigger } from "../notes/note-drawer";
import type { SheetTopic } from "../../server/sheets";
import { ProgressCheckbox } from "../progress/progress-checkbox";
import { ProgressStatus } from "../progress/progress-status";
import { DifficultyBadge } from "./difficulty-badge";
import { ExternalLink } from "./external-link";

function index(n: number) {
  return String(n).padStart(2, "0");
}

/**
 * One topic: its problems and resources. Signed-in users get a checkbox in each
 * problem row's leading slot (signed-out users see the problem number there),
 * a "Mark as studied" box on reading topics, and the topic's status.
 */
export function TopicSection({
  topic,
  subjectTitle,
  viewer,
  saved,
  notes = null,
  problemNumbers,
}: {
  topic: SheetTopic;
  /** For the note drawer's context line. */
  subjectTitle: string;
  viewer: SheetViewerProgress | null;
  /** The signed-in user's bookmarks in this sheet; null for visitors. */
  saved: SavedIds | null;
  /** Problems the signed-in user has a note on; null for visitors. */
  notes?: ReadonlySet<string> | null;
  /** Original positions while filtering, so numbers don't shift. */
  problemNumbers?: ReadonlyMap<string, number>;
}) {
  const isEmpty = topic.problems.length === 0 && topic.resources.length === 0;
  const anchorId = topicAnchorId(topic.slug);
  const headingId = `${anchorId}-heading`;
  const progress = viewer?.progress.topics.get(topic.id);
  const isReading = !topic.hasProblems;
  // Signed-in users get per-row actions (note, bookmark) in one trailing cell.
  const hasActions = Boolean(saved || notes);

  return (
    <section
      id={anchorId}
      aria-labelledby={headingId}
      // Roadmap links land here (#topic-slug): leave breathing room above, and
      // briefly mark the target so the eye finds it.
      className="-mx-3 grid scroll-mt-8 gap-3 rounded-lg px-3 py-2 transition-[background-color,box-shadow] duration-300 ease-out target:bg-muted/40 target:ring-1 target:ring-ring/40 motion-reduce:transition-none"
    >
      <div className="grid gap-1">
        <div className="flex items-center justify-between gap-3">
          <h3 id={headingId} className="type-heading-sm">
            {topic.title}
          </h3>
          <span className="flex shrink-0 items-center gap-1">
            {progress?.counts ? <ProgressStatus progress={progress} /> : null}
            {saved ? (
              <BookmarkToggle
                kind="topic"
                id={topic.id}
                title={topic.title}
                saved={saved.topicIds.has(topic.id)}
                className="-my-1"
              />
            ) : null}
          </span>
        </div>
        {topic.description ? (
          <p className="type-body-sm text-muted-foreground">
            {topic.description}
          </p>
        ) : null}
      </div>

      {viewer && isReading ? (
        <label className="flex w-fit cursor-pointer items-center gap-2.5 rounded-md type-body-sm select-none">
          <ProgressCheckbox
            kind="topic"
            id={topic.id}
            checked={viewer.snapshot.studiedTopicIds.has(topic.id)}
          />
          Mark as studied
        </label>
      ) : null}

      {topic.problems.length > 0 ? (
        <ol aria-label={`${topic.title} problems`} className="grid">
          {topic.problems.map((problem, i) => {
            const done = viewer?.snapshot.completedProblemIds.has(problem.id);
            return (
              <li
                key={problem.id}
                className={cn(
                  "grid items-center gap-x-3 border-t py-2.5 first:border-t-0",
                  hasActions
                    ? "grid-cols-[2rem_minmax(0,1fr)_auto_auto] sm:grid-cols-[2.5rem_minmax(0,1fr)_auto_auto]"
                    : "grid-cols-[2rem_minmax(0,1fr)_auto] sm:grid-cols-[2.5rem_minmax(0,1fr)_auto]",
                )}
              >
                {viewer ? (
                  <ProgressCheckbox
                    kind="problem"
                    id={problem.id}
                    checked={Boolean(done)}
                    label={`${problem.title} done`}
                  />
                ) : (
                  <span aria-hidden className="type-meta text-muted-foreground">
                    {index(problemNumbers?.get(problem.id) ?? i + 1)}
                  </span>
                )}
                {problem.link ? (
                  <ExternalLink
                    href={problem.link}
                    className={cn(
                      "type-body-sm",
                      done && "text-muted-foreground",
                    )}
                  >
                    {problem.title}
                  </ExternalLink>
                ) : (
                  <span
                    className={cn(
                      "type-body-sm",
                      done && "text-muted-foreground",
                    )}
                  >
                    {problem.title}
                  </span>
                )}
                {problem.difficulty ? (
                  <DifficultyBadge difficulty={problem.difficulty} />
                ) : (
                  <span />
                )}
                {hasActions ? (
                  <span className="-my-1 flex items-center">
                    {notes ? (
                      <NoteTrigger
                        problemId={problem.id}
                        problemTitle={problem.title}
                        context={`${subjectTitle} · ${topic.title}`}
                        hasNote={notes.has(problem.id)}
                      />
                    ) : null}
                    {saved ? (
                      <BookmarkToggle
                        kind="problem"
                        id={problem.id}
                        title={problem.title}
                        saved={saved.problemIds.has(problem.id)}
                      />
                    ) : null}
                  </span>
                ) : null}
              </li>
            );
          })}
        </ol>
      ) : null}

      {topic.resources.length > 0 ? (
        <div className="grid gap-2 rounded-lg bg-muted/50 p-3">
          <p className="flex items-center gap-1.5 type-eyebrow text-muted-foreground">
            <BookOpenIcon aria-hidden className="size-3.5" />
            Resources
          </p>
          <ul className="grid gap-2">
            {topic.resources.map((resource) => (
              <li key={resource.id} className="grid gap-0.5">
                <span className="flex items-baseline gap-2">
                  <span
                    className={cn(
                      badgeVariants({ variant: "outline" }),
                      "shrink-0 bg-background",
                    )}
                  >
                    {RESOURCE_KIND_LABEL[resourceKind(resource.link)]}
                  </span>
                  <ExternalLink
                    href={resource.link}
                    className="type-body-sm font-medium"
                  >
                    {resource.title}
                  </ExternalLink>
                </span>
                <p className="type-caption text-muted-foreground">
                  {resource.description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {isEmpty ? (
        <p className="type-body-sm text-muted-foreground">
          Problems and resources for this topic are coming soon.
        </p>
      ) : null}
    </section>
  );
}
