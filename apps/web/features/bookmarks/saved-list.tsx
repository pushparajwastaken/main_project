import type { SavedProblem, SavedTopic } from "../../server/bookmarks";
import { DifficultyBadge } from "../sheets/difficulty-badge";
import { ExternalLink } from "../sheets/external-link";
import { BookmarkToggle } from "./bookmark-toggle";

const dateFormat = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "short",
});

function Breadcrumb({
  item,
  includeTopic,
}: {
  item: SavedProblem | SavedTopic;
  includeTopic: boolean;
}) {
  const parts = [item.sheet.title, item.subject.title];
  if (includeTopic) parts.push(item.topic.title);
  return (
    <p className="font-mono text-[11px] text-muted-foreground">
      {parts.join(" · ")}
    </p>
  );
}

function SavedDate({ date }: { date: Date }) {
  return (
    <time
      dateTime={date.toISOString()}
      className="shrink-0 font-mono text-[11px] text-muted-foreground"
    >
      Saved {dateFormat.format(date)}
    </time>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
      {children}
    </p>
  );
}

// Links back to the sheet are plain <a>: a full load lets the browser scroll to
// #topic and apply :target natively (as on the roadmap).
const backLink =
  "rounded-sm font-medium break-words underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50";

export function SavedProblems({ items }: { items: SavedProblem[] }) {
  if (items.length === 0) {
    return (
      <Empty>
        No saved problems yet. Use the bookmark next to a problem on any sheet.
      </Empty>
    );
  }
  return (
    <ul className="grid rounded-xl border bg-card">
      {items.map((item) => (
        <li
          key={item.id}
          className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1 border-t px-4 py-3 first:border-t-0"
        >
          <div className="grid min-w-0 gap-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <a href={item.href} className={backLink}>
                {item.problem.title}
              </a>
              {item.problem.difficulty ? (
                <DifficultyBadge difficulty={item.problem.difficulty} />
              ) : null}
            </div>
            <Breadcrumb item={item} includeTopic />
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <SavedDate date={item.savedAt} />
              {item.problem.link ? (
                <ExternalLink
                  href={item.problem.link}
                  className="font-mono text-[11px] text-muted-foreground"
                >
                  Open on LeetCode
                </ExternalLink>
              ) : null}
            </div>
          </div>
          <BookmarkToggle
            kind="problem"
            id={item.problem.id}
            title={item.problem.title}
            saved
          />
        </li>
      ))}
    </ul>
  );
}

export function SavedTopics({ items }: { items: SavedTopic[] }) {
  if (items.length === 0) {
    return (
      <Empty>
        No saved topics yet. Use the bookmark next to a topic heading on any
        sheet.
      </Empty>
    );
  }
  return (
    <ul className="grid rounded-xl border bg-card">
      {items.map((item) => (
        <li
          key={item.id}
          className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1 border-t px-4 py-3 first:border-t-0"
        >
          <div className="grid min-w-0 gap-1">
            <a href={item.href} className={backLink}>
              {item.topic.title}
            </a>
            <Breadcrumb item={item} includeTopic={false} />
            <SavedDate date={item.savedAt} />
          </div>
          <BookmarkToggle
            kind="topic"
            id={item.topic.id}
            title={item.topic.title}
            saved
          />
        </li>
      ))}
    </ul>
  );
}
