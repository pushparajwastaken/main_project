import type { RoadmapSeed, SheetSeed, TopicPath } from "./types";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Checks seed data before touching the database, mirroring the DB constraints
 * (slug uniqueness per parent, unique resource links per topic, roadmap nodes
 * unique per roadmap, edges within one roadmap, no self-loops) plus rules the
 * DB cannot check (slug format, http(s) links, acyclic roadmaps).
 * Returns a list of problems; empty means valid.
 */
export function validateSeed(
  sheets: SheetSeed[],
  roadmaps: RoadmapSeed[],
): string[] {
  const errors: string[] = [];
  const topicPaths = new Set<string>();

  const checkSlug = (slug: string, where: string) => {
    if (!SLUG.test(slug)) errors.push(`${where}: invalid slug "${slug}"`);
  };
  const checkUnique = (seen: Set<string>, key: string, where: string) => {
    if (seen.has(key)) errors.push(`${where}: duplicate "${key}"`);
    seen.add(key);
  };
  const checkUrl = (link: string, where: string) => {
    try {
      const { protocol } = new URL(link);
      if (protocol !== "https:" && protocol !== "http:") throw new Error();
    } catch {
      errors.push(`${where}: invalid URL "${link}"`);
    }
  };

  const sheetSlugs = new Set<string>();
  for (const sheet of sheets) {
    checkSlug(sheet.slug, "sheet");
    checkUnique(sheetSlugs, sheet.slug, "sheet");
    const subjectSlugs = new Set<string>();
    for (const subject of sheet.subjects) {
      const subjectPath = `${sheet.slug}/${subject.slug}`;
      checkSlug(subject.slug, subjectPath);
      checkUnique(subjectSlugs, subject.slug, `${sheet.slug} subjects`);
      const topicSlugs = new Set<string>();
      for (const topic of subject.topics) {
        const topicPath = `${subjectPath}/${topic.slug}`;
        checkSlug(topic.slug, topicPath);
        checkUnique(topicSlugs, topic.slug, `${subjectPath} topics`);
        topicPaths.add(topicPath);
        const problemSlugs = new Set<string>();
        for (const problem of topic.problems ?? []) {
          checkSlug(problem.slug, `${topicPath} problem`);
          checkUnique(problemSlugs, problem.slug, `${topicPath} problems`);
          if (problem.link)
            checkUrl(problem.link, `${topicPath}/${problem.slug}`);
        }
        const links = new Set<string>();
        for (const resource of topic.resources ?? []) {
          checkUnique(links, resource.link, `${topicPath} resource links`);
          checkUrl(resource.link, `${topicPath} resource`);
        }
      }
    }
  }

  const roadmapSlugs = new Set<string>();
  for (const roadmap of roadmaps) {
    checkSlug(roadmap.slug, "roadmap");
    checkUnique(roadmapSlugs, roadmap.slug, "roadmap");
    const nodes = new Set<string>();
    for (const node of roadmap.nodes) {
      checkUnique(nodes, node.topic, `${roadmap.slug} nodes`);
      if (!topicPaths.has(node.topic)) {
        errors.push(
          `${roadmap.slug}: node references unknown topic "${node.topic}"`,
        );
      }
      if (!Number.isFinite(node.x) || !Number.isFinite(node.y)) {
        errors.push(
          `${roadmap.slug}: node "${node.topic}" has non-numeric coordinates`,
        );
      }
    }
    const edges = new Set<string>();
    for (const [from, to] of roadmap.edges) {
      const where = `${roadmap.slug} edge ${from} -> ${to}`;
      checkUnique(edges, `${from} -> ${to}`, `${roadmap.slug} edges`);
      if (from === to) errors.push(`${where}: self-loop`);
      if (!nodes.has(from) || !nodes.has(to))
        errors.push(`${where}: endpoint is not a node of this roadmap`);
    }
    if (hasCycle(roadmap.edges))
      errors.push(`${roadmap.slug}: edges contain a cycle`);
  }

  return errors;
}

/** Kahn's algorithm: true if the directed graph is not a DAG. */
function hasCycle(edges: [TopicPath, TopicPath][]): boolean {
  const indegree = new Map<string, number>();
  const out = new Map<string, string[]>();
  for (const [from, to] of edges) {
    indegree.set(from, indegree.get(from) ?? 0);
    indegree.set(to, (indegree.get(to) ?? 0) + 1);
    out.set(from, [...(out.get(from) ?? []), to]);
  }
  const queue = [...indegree].filter(([, d]) => d === 0).map(([n]) => n);
  let visited = 0;
  for (let node = queue.shift(); node !== undefined; node = queue.shift()) {
    visited++;
    for (const next of out.get(node) ?? []) {
      const d = (indegree.get(next) ?? 0) - 1;
      indegree.set(next, d);
      if (d === 0) queue.push(next);
    }
  }
  return visited !== indegree.size;
}
