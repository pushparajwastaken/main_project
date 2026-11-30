import { BookOpenIcon } from "lucide-react";
import { topicAnchorId } from "../../lib/sheet-navigation";
import type { SheetTopic } from "../../server/sheets";
import { DifficultyBadge } from "./difficulty-badge";
import { ExternalLink } from "./external-link";

function index(n: number) {
  return String(n).padStart(2, "0");
}

/**
 * One topic: its problems and resources. Each problem row starts with a fixed
 * slot (currently its number) reserved for a future completion checkbox.
 */
export function TopicSection({ topic }: { topic: SheetTopic }) {
  const isEmpty = topic.problems.length === 0 && topic.resources.length === 0;
  const anchorId = topicAnchorId(topic.slug);
  const headingId = `${anchorId}-heading`;

  return (
    <section
      id={anchorId}
      aria-labelledby={headingId}
      // Roadmap links land here (#topic-slug): leave breathing room above, and
      // briefly mark the target so the eye finds it.
      className="-mx-3 grid scroll-mt-8 gap-3 rounded-lg px-3 py-2 transition-[background-color,box-shadow] duration-300 ease-out target:bg-muted/40 target:ring-1 target:ring-ring/40 motion-reduce:transition-none"
    >
      <div className="grid gap-1">
        <h3 id={headingId} className="text-sm font-semibold">
          {topic.title}
        </h3>
        {topic.description ? (
          <p className="text-sm text-muted-foreground">{topic.description}</p>
        ) : null}
      </div>

      {topic.problems.length > 0 ? (
        <ol aria-label={`${topic.title} problems`} className="grid">
          {topic.problems.map((problem, i) => (
            <li
              key={problem.id}
              className="grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-x-3 border-t py-2.5 first:border-t-0 sm:grid-cols-[2.5rem_minmax(0,1fr)_auto]"
            >
              {/* Reserved slot: becomes the completion checkbox. */}
              <span
                aria-hidden
                className="font-mono text-xs text-muted-foreground tabular-nums"
              >
                {index(i + 1)}
              </span>
              {problem.link ? (
                <ExternalLink href={problem.link} className="text-sm">
                  {problem.title}
                </ExternalLink>
              ) : (
                <span className="text-sm">{problem.title}</span>
              )}
              {problem.difficulty ? (
                <DifficultyBadge difficulty={problem.difficulty} />
              ) : (
                <span />
              )}
            </li>
          ))}
        </ol>
      ) : null}

      {topic.resources.length > 0 ? (
        <div className="grid gap-2 rounded-lg bg-muted/50 p-3">
          <p className="flex items-center gap-1.5 font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
            <BookOpenIcon aria-hidden className="size-3.5" />
            Resources
          </p>
          <ul className="grid gap-2">
            {topic.resources.map((resource) => (
              <li key={resource.id} className="grid gap-0.5">
                <ExternalLink
                  href={resource.link}
                  className="text-sm font-medium"
                >
                  {resource.title}
                </ExternalLink>
                <p className="text-xs text-muted-foreground">
                  {resource.description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {isEmpty ? (
        <p className="text-sm text-muted-foreground">
          Problems and resources for this topic are coming soon.
        </p>
      ) : null}
    </section>
  );
}
