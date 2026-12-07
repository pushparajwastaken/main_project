/**
 * Seeds starter learning content (sheets → subjects → topics → problems /
 * resources, and roadmaps).
 *
 *   bun run db:seed                       # via `prisma db seed` (loads repo-root .env)
 *   bun prisma/seed.ts --dry-run          # validate the data only, no database
 *
 * Idempotent: rows are upserted by their slug (or link, for resources), so it
 * is safe to re-run after editing the data. The only rows it deletes are
 * resources no longer listed under a seeded topic (nothing references a
 * resource). Sheets, subjects, topics, problems and roadmap rows are never
 * deleted, so user progress is never lost; remove retired content
 * deliberately instead.
 */
import { prisma, type Prisma } from "../src/index";
import { roadmaps } from "./seed/roadmaps";
import { sheets } from "./seed/sheets";
import type { RoadmapSeed, SheetSeed } from "./seed/types";
import { validateSeed } from "./seed/validate";

type Tx = Prisma.TransactionClient;
const TX_OPTIONS = { timeout: 60_000, maxWait: 10_000 };

async function seedSheet(tx: Tx, data: SheetSeed, position: number) {
  const fields = { title: data.title, description: data.description, position };
  const sheet = await tx.sheet.upsert({
    where: { slug: data.slug },
    create: { slug: data.slug, ...fields },
    update: fields,
  });

  for (const [subjectPos, s] of data.subjects.entries()) {
    const subjectFields = {
      title: s.title,
      description: s.description,
      position: subjectPos,
    };
    const subject = await tx.subject.upsert({
      where: { sheetId_slug: { sheetId: sheet.id, slug: s.slug } },
      create: { sheetId: sheet.id, slug: s.slug, ...subjectFields },
      update: subjectFields,
    });

    for (const [topicPos, t] of s.topics.entries()) {
      const problems = t.problems ?? [];
      const topicFields = {
        title: t.title,
        description: t.description ?? null,
        position: topicPos,
        hasProblems: problems.length > 0,
      };
      const topic = await tx.topic.upsert({
        where: { subjectId_slug: { subjectId: subject.id, slug: t.slug } },
        create: { subjectId: subject.id, slug: t.slug, ...topicFields },
        update: topicFields,
      });

      for (const [problemPos, p] of problems.entries()) {
        const problemFields = {
          title: p.title,
          link: p.link ?? null,
          difficulty: p.difficulty ?? null,
          position: problemPos,
        };
        await tx.problem.upsert({
          where: { topicId_slug: { topicId: topic.id, slug: p.slug } },
          create: { topicId: topic.id, slug: p.slug, ...problemFields },
          update: problemFields,
        });
      }

      // Resources are the one thing the seed removes: a seeded topic keeps
      // exactly the resources listed for it. Nothing references a resource
      // (bookmarks, notes and progress point at problems and topics), so no
      // user data is lost.
      const resources = t.resources ?? [];
      await tx.resource.deleteMany({
        where: {
          topicId: topic.id,
          link: { notIn: resources.map((r) => r.link) },
        },
      });
      for (const [resourcePos, r] of resources.entries()) {
        const resourceFields = {
          title: r.title,
          description: r.description,
          position: resourcePos,
        };
        await tx.resource.upsert({
          where: { topicId_link: { topicId: topic.id, link: r.link } },
          create: { topicId: topic.id, link: r.link, ...resourceFields },
          update: resourceFields,
        });
      }
    }
  }
}

async function findTopicId(tx: Tx, path: string): Promise<string> {
  const [sheetSlug, subjectSlug, topicSlug] = path.split("/");
  const topic = await tx.topic.findFirst({
    where: {
      slug: topicSlug,
      subject: { slug: subjectSlug, sheet: { slug: sheetSlug } },
    },
    select: { id: true },
  });
  if (!topic) throw new Error(`Roadmap references missing topic "${path}"`);
  return topic.id;
}

async function seedRoadmap(tx: Tx, data: RoadmapSeed) {
  const fields = { title: data.title, description: data.description ?? null };
  const roadmap = await tx.roadmap.upsert({
    where: { slug: data.slug },
    create: { slug: data.slug, ...fields },
    update: fields,
  });

  const nodeIdByTopic = new Map<string, string>();
  for (const n of data.nodes) {
    const topicId = await findTopicId(tx, n.topic);
    const coords = { x: String(n.x), y: String(n.y) };
    const node = await tx.roadmapNode.upsert({
      where: { roadmapId_topicId: { roadmapId: roadmap.id, topicId } },
      create: { roadmapId: roadmap.id, topicId, ...coords },
      update: coords,
    });
    nodeIdByTopic.set(n.topic, node.id);
  }

  for (const [from, to] of data.edges) {
    const fromId = nodeIdByTopic.get(from);
    const toId = nodeIdByTopic.get(to);
    if (!fromId || !toId)
      throw new Error(`Edge ${from} -> ${to} has an unknown endpoint`);
    await tx.roadmapEdge.upsert({
      where: { fromId_toId: { fromId, toId } },
      create: { roadmapId: roadmap.id, fromId, toId },
      update: {},
    });
  }
}

async function main() {
  const errors = validateSeed(sheets, roadmaps);
  if (errors.length > 0) {
    throw new Error(`Seed data is invalid:\n  - ${errors.join("\n  - ")}`);
  }

  const counts = sheets.reduce(
    (acc, sheet) => {
      for (const s of sheet.subjects) {
        acc.subjects++;
        for (const t of s.topics) {
          acc.topics++;
          acc.problems += t.problems?.length ?? 0;
          acc.resources += t.resources?.length ?? 0;
        }
      }
      return acc;
    },
    { subjects: 0, topics: 0, problems: 0, resources: 0 },
  );
  const summary = `${sheets.length} sheets, ${counts.subjects} subjects, ${counts.topics} topics, ${counts.problems} problems, ${counts.resources} resources, ${roadmaps.length} roadmaps`;

  if (process.argv.includes("--dry-run")) {
    console.log(
      `Seed data is valid (${summary}). Dry run: database not touched.`,
    );
    return;
  }

  // One transaction per sheet/roadmap: each is all-or-nothing, and a failure
  // in one does not leave a half-written tree behind.
  for (const [position, sheet] of sheets.entries()) {
    await prisma.$transaction(
      (tx) => seedSheet(tx, sheet, position),
      TX_OPTIONS,
    );
    console.log(`Seeded sheet "${sheet.slug}"`);
  }
  for (const roadmap of roadmaps) {
    await prisma.$transaction((tx) => seedRoadmap(tx, roadmap), TX_OPTIONS);
    console.log(`Seeded roadmap "${roadmap.slug}"`);
  }
  console.log(`Done: ${summary}.`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
