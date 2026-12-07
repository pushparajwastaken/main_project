import type { Metadata } from "next";
import { SavedProblems, SavedTopics } from "@/features/bookmarks/saved-list";
import { NoteDrawer } from "@/features/notes/note-drawer";
import { SavedNotes } from "@/features/notes/saved-notes";
import { listBookmarks } from "@/server/bookmarks";
import { listNotes } from "@/server/notes";
import { requireSession } from "@/server/session";

export const metadata: Metadata = { title: "Saved" };

const navLink =
  "rounded-sm text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50";

/**
 * The route is public, but its content is personal: signed-out visitors are
 * sent to /sign-in and brought back here afterwards. Bookmarks and notes are
 * loaded independently; a note is listed whether or not its problem is saved.
 */
export default async function SavedPage() {
  const { user } = await requireSession("/saved");
  const [{ problems, topics }, notes] = await Promise.all([
    listBookmarks(user.id),
    listNotes(user.id),
  ]);

  const sections = [
    {
      id: "problems",
      title: "Problems",
      count: problems.length,
      list: <SavedProblems items={problems} />,
    },
    {
      id: "topics",
      title: "Topics",
      count: topics.length,
      list: <SavedTopics items={topics} />,
    },
    {
      id: "notes",
      title: "Notes",
      count: notes.length,
      list: <SavedNotes items={notes} />,
    },
  ];

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-10 px-6 py-12 sm:py-16">
      <header className="grid gap-3">
        <p className="type-meta text-muted-foreground">~/saved</p>
        <h1 className="type-display-lg">Saved</h1>
        <p className="max-w-2xl type-body-lg text-muted-foreground">
          Problems and topics you&apos;ve bookmarked to come back to, and your
          private notes. Neither changes your progress.
        </p>
        <nav
          aria-label="Saved sections"
          className="flex flex-wrap gap-x-4 gap-y-1 type-meta"
        >
          {sections.map((section) => (
            <a key={section.id} href={`#${section.id}`} className={navLink}>
              {section.title} ({section.count})
            </a>
          ))}
        </nav>
      </header>

      {sections.map((section) => (
        <section
          key={section.id}
          id={section.id}
          aria-labelledby={`${section.id}-heading`}
          className="grid scroll-mt-8 gap-4"
        >
          <h2
            id={`${section.id}-heading`}
            className="flex items-baseline gap-2 type-heading-lg"
          >
            {section.title}
            <span className="type-meta text-muted-foreground">
              {section.count}
            </span>
          </h2>
          {section.list}
        </section>
      ))}

      <NoteDrawer />
    </main>
  );
}
