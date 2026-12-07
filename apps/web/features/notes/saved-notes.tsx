import type { SavedNote } from "../../server/notes";
import { DifficultyBadge } from "../sheets/difficulty-badge";
import { ExternalLink } from "../sheets/external-link";
import { NoteDeleteButton } from "./note-delete-button";
import { NoteEditButton } from "./note-drawer";

const dateFormat = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "short",
});

// Links back to the sheet are plain <a>, as in the saved lists: a full load
// lets the browser scroll to #topic and apply :target natively.
const backLink =
  "rounded-sm type-heading-sm break-words underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50";

/**
 * The user's notes, most recently updated first. A note shows here whether or
 * not its problem is bookmarked.
 */
export function SavedNotes({ items }: { items: SavedNote[] }) {
  if (items.length === 0) {
    return (
      <p className="rounded-xl border border-dashed p-6 text-center type-body-sm text-muted-foreground">
        No notes yet. Use the note button next to a problem on any sheet.
      </p>
    );
  }
  return (
    <ul className="grid rounded-xl border bg-card">
      {items.map((item) => (
        <li
          key={item.id}
          className="grid gap-3 border-t px-4 py-4 first:border-t-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start"
        >
          <div className="grid min-w-0 gap-1.5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <a href={item.href} className={backLink}>
                {item.problem.title}
              </a>
              {item.problem.difficulty ? (
                <DifficultyBadge difficulty={item.problem.difficulty} />
              ) : null}
            </div>
            <p className="type-meta-sm text-muted-foreground">
              {[item.sheet.title, item.subject.title, item.topic.title].join(
                " · ",
              )}
            </p>
            <p className="line-clamp-2 type-body-sm break-words">
              {item.preview}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <time
                dateTime={item.updatedAt.toISOString()}
                className="type-meta-sm text-muted-foreground"
              >
                Updated {dateFormat.format(item.updatedAt)}
              </time>
              {item.problem.link ? (
                <ExternalLink
                  href={item.problem.link}
                  className="type-meta-sm text-muted-foreground"
                >
                  Open on LeetCode
                </ExternalLink>
              ) : null}
            </div>
          </div>
          <div className="flex items-center gap-1 sm:justify-end">
            <NoteEditButton
              payload={{
                problemId: item.problem.id,
                problemTitle: item.problem.title,
                context: `${item.subject.title} · ${item.topic.title}`,
                note: { content: item.content, updatedAt: item.updatedAt },
              }}
            />
            <NoteDeleteButton
              problemId={item.problem.id}
              problemTitle={item.problem.title}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
