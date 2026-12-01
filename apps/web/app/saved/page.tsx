import type { Metadata } from "next";
import { SavedProblems, SavedTopics } from "@/features/bookmarks/saved-list";
import { listBookmarks } from "@/server/bookmarks";
import { requireSession } from "@/server/session";

export const metadata: Metadata = { title: "Saved" };

/**
 * The route is public, but its content is personal: signed-out visitors are
 * sent to /sign-in and brought back here afterwards.
 */
export default async function SavedPage() {
  const { user } = await requireSession("/saved");
  const { problems, topics } = await listBookmarks(user.id);

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-10 px-6 py-12 sm:py-16">
      <header className="grid gap-3">
        <p className="type-meta text-muted-foreground">~/saved</p>
        <h1 className="type-display-lg">Saved</h1>
        <p className="max-w-2xl type-body-lg text-muted-foreground">
          Problems and topics you&apos;ve bookmarked to come back to. Saving
          something doesn&apos;t change your progress.
        </p>
        <nav aria-label="Saved sections" className="flex gap-4 type-meta">
          <a
            href="#problems"
            className="rounded-sm text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Problems ({problems.length})
          </a>
          <a
            href="#topics"
            className="rounded-sm text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Topics ({topics.length})
          </a>
        </nav>
      </header>

      <section
        id="problems"
        aria-labelledby="problems-heading"
        className="grid scroll-mt-8 gap-4"
      >
        <h2
          id="problems-heading"
          className="flex items-baseline gap-2 type-heading-lg"
        >
          Problems
          <span className="type-meta text-muted-foreground">
            {problems.length}
          </span>
        </h2>
        <SavedProblems items={problems} />
      </section>

      <section
        id="topics"
        aria-labelledby="topics-heading"
        className="grid scroll-mt-8 gap-4"
      >
        <h2
          id="topics-heading"
          className="flex items-baseline gap-2 type-heading-lg"
        >
          Topics
          <span className="type-meta text-muted-foreground">
            {topics.length}
          </span>
        </h2>
        <SavedTopics items={topics} />
      </section>
    </main>
  );
}
