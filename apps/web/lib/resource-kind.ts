export type ResourceKind = "video" | "playlist" | "course" | "practice";

const PRACTICE_HOSTS = new Set(["overthewire.org", "picoctf.org"]);

/**
 * What a resource link is, derived from its URL (no stored column): YouTube
 * videos and playlists, practice sites, and everything else (roadmap.sh,
 * The Odin Project, freeCodeCamp) as a course. The seed only accepts these
 * hosts; see RESOURCE_HOSTS in packages/db/prisma/seed/validate.ts.
 */
export function resourceKind(link: string): ResourceKind {
  let url: URL;
  try {
    url = new URL(link);
  } catch {
    return "course";
  }
  const host = url.hostname.replace(/^www\./, "");
  if (host === "youtube.com" || host === "youtu.be") {
    return url.pathname === "/playlist" ? "playlist" : "video";
  }
  if (PRACTICE_HOSTS.has(host)) return "practice";
  return "course";
}

export const RESOURCE_KIND_LABEL: Record<ResourceKind, string> = {
  video: "Video",
  playlist: "Playlist",
  course: "Course",
  practice: "Practice",
};
