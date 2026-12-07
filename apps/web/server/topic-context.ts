import "server-only";
import { sheetTopicHref } from "../lib/sheet-navigation";

// Where a topic sits in the content tree (sheet · subject · topic) plus a link
// back to it on its sheet page. Shared by lists that show items out of their
// sheet (saved items, notes).

export type TopicContext = {
  topic: { id: string; slug: string; title: string };
  subject: { slug: string; title: string };
  sheet: { slug: string; title: string };
  /** Back to the item on its sheet page (subject expanded, topic in view). */
  href: string;
};

/** Prisma `select` for a topic with what `topicContext` needs. */
export const topicContextSelect = {
  id: true,
  slug: true,
  title: true,
  subject: {
    select: {
      slug: true,
      title: true,
      sheet: { select: { slug: true, title: true } },
    },
  },
} as const;

export function topicContext(topic: {
  id: string;
  slug: string;
  title: string;
  subject: {
    slug: string;
    title: string;
    sheet: { slug: string; title: string };
  };
}): TopicContext {
  return {
    topic: { id: topic.id, slug: topic.slug, title: topic.title },
    subject: { slug: topic.subject.slug, title: topic.subject.title },
    sheet: topic.subject.sheet,
    href: sheetTopicHref(
      topic.subject.sheet.slug,
      topic.subject.slug,
      topic.slug,
    ),
  };
}
