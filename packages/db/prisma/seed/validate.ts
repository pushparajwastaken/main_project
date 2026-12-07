import type { RoadmapSeed, SheetSeed, TopicPath } from "./types";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Hosts a resource may link to. Resources are videos first (YouTube), plus a
 * few free structured courses and practice sites. Articles are not accepted.
 */
export const RESOURCE_HOSTS = [
  "www.youtube.com",
  "roadmap.sh",
  "www.theodinproject.com",
  "www.freecodecamp.org",
  "overthewire.org",
  "picoctf.org",
] as const;

const YOUTUBE_VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const YOUTUBE_LIST_ID = /^[A-Za-z0-9_-]{10,64}$/;

/**
 * Why a resource link is not acceptable, or null if it is: https, an allowed
 * host, and for YouTube a plain watch (`?v=`) or playlist (`?list=`) URL.
 */
export function resourceLinkProblem(link: string): string | null {
  let url: URL;
  try {
    url = new URL(link);
  } catch {
    return "is not a URL";
  }
  if (url.protocol !== "https:") return "must use https";
  if (!(RESOURCE_HOSTS as readonly string[]).includes(url.hostname))
    return `host "${url.hostname}" is not an allowed resource host`;
  if (url.hostname !== "www.youtube.com") return null;

  const params = [...url.searchParams.keys()];
  if (url.pathname === "/watch") {
    const ok =
      YOUTUBE_VIDEO_ID.test(url.searchParams.get("v") ?? "") &&
      params.every((p) => p === "v");
    return ok ? null : "must be https://www.youtube.com/watch?v=<id>";
  }
  if (url.pathname === "/playlist") {
    const ok =
      YOUTUBE_LIST_ID.test(url.searchParams.get("list") ?? "") &&
      params.every((p) => p === "list");
    return ok ? null : "must be https://www.youtube.com/playlist?list=<id>";
  }
  return "must be a YouTube video or playlist link";
}

/**
 * Checks seed data before touching the database, mirroring the DB constraints
 * (slug uniqueness per parent, unique resource links per topic, roadmap nodes
 * unique per roadmap, edges within one roadmap, no self-loops) plus rules the
 * DB cannot check (slug format, http(s) links, allowed resource hosts,
 * acyclic roadmaps).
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
          const problem = resourceLinkProblem(resource.link);
          if (problem)
            errors.push(`${topicPath} resource "${resource.link}" ${problem}`);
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
