/**
 * Checks that every resource link in the seed data is live.
 *
 *   bun prisma/seed/check-links.ts           # print failures only
 *   bun prisma/seed/check-links.ts --all     # also print each video's title and channel
 *
 * YouTube links go through YouTube's public oEmbed endpoint, which returns
 * the real title and channel of a public video or playlist (and an error for
 * private, deleted or made-up ones). Other links must answer 200.
 * Needs the network, so it is not part of CI; run it after editing resources.
 */
import { sheets } from "./sheets";

interface Row {
  where: string;
  link: string;
}

const rows: Row[] = sheets.flatMap((sheet) =>
  sheet.subjects.flatMap((subject) =>
    subject.topics.flatMap((topic) =>
      (topic.resources ?? []).map((r) => ({
        where: `${sheet.slug}/${subject.slug}/${topic.slug}`,
        link: r.link,
      })),
    ),
  ),
);

const TIMEOUT_MS = 20_000;

async function check(link: string): Promise<string> {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  if (new URL(link).hostname === "www.youtube.com") {
    const res = await fetch(
      `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(link)}`,
      { signal },
    );
    if (!res.ok) throw new Error(`oEmbed ${res.status}`);
    const data = (await res.json()) as { title?: string; author_name?: string };
    return `${data.author_name ?? "?"} · ${data.title ?? "?"}`;
  }
  const res = await fetch(link, {
    signal,
    redirect: "follow",
    headers: { "user-agent": "Mozilla/5.0 (link check)" },
  });
  if (res.status !== 200) throw new Error(`HTTP ${res.status}`);
  return `HTTP 200`;
}

const verbose = process.argv.includes("--all");
const failures: string[] = [];
const CONCURRENCY = 8;
let next = 0;

async function worker() {
  for (let i = next++; i < rows.length; i = next++) {
    const row = rows[i]!;
    try {
      const info = await check(row.link);
      if (verbose) console.log(`ok   ${row.link}  ${info}  (${row.where})`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      failures.push(`${row.link}  ${message}  (${row.where})`);
    }
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, worker));

if (failures.length > 0) {
  console.error(`${failures.length} of ${rows.length} links failed:`);
  for (const f of failures) console.error(`FAIL ${f}`);
  process.exitCode = 1;
} else {
  console.log(`All ${rows.length} resource links are live.`);
}
