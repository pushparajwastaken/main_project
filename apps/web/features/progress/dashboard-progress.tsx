import { CheckCircle2Icon } from "lucide-react";
import Link from "next/link";
import { sheetTopicHref } from "../../lib/sheet-navigation";
import type { DashboardProgress as Data } from "../../server/progress";
import { ProgressMeter } from "./progress-meter";

const dateFormat = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "short",
});

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid content-start gap-4 rounded-xl border bg-card p-5">
      <h2 className="font-mono text-xs tracking-wide text-muted-foreground uppercase">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Overall and per-sheet progress, plus recently completed problems. */
export function DashboardProgress({ data }: { data: Data }) {
  const { overall, sheets, recent } = data;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="grid content-start gap-6">
        <Section title="Overall progress">
          <div className="grid gap-2">
            <p className="flex items-baseline justify-between gap-4">
              <span className="font-mono text-3xl font-semibold tracking-tight tabular-nums">
                {overall.percent}%
              </span>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {overall.done} of {overall.total} done
              </span>
            </p>
            <ProgressMeter
              percent={overall.percent}
              complete={overall.isComplete}
              label="Overall progress"
              className="h-2"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Counts the problems you&apos;ve marked done and the reading topics
            you&apos;ve marked as studied.
          </p>
        </Section>

        <Section title="Sheets">
          {sheets.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No sheets have been published yet.
            </p>
          ) : (
            <ul className="grid gap-4">
              {sheets.map(({ slug, title, progress }) => (
                <li key={slug} className="grid gap-2">
                  <div className="flex items-baseline justify-between gap-4">
                    <Link
                      href={`/sheets/${slug}`}
                      className="rounded-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {title}
                    </Link>
                    <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs text-muted-foreground tabular-nums">
                      {progress.isComplete ? (
                        <CheckCircle2Icon
                          aria-hidden
                          className="size-3.5 text-success"
                        />
                      ) : null}
                      {progress.percent}% · {progress.done}/{progress.total}
                    </span>
                  </div>
                  <ProgressMeter
                    percent={progress.percent}
                    complete={progress.isComplete}
                    label={`${title} progress`}
                  />
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>

      <Section title="Recently completed">
        {recent.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nothing yet. Tick a problem on a{" "}
            <Link
              href="/sheets"
              className="text-foreground underline underline-offset-4"
            >
              sheet
            </Link>{" "}
            and it will show up here.
          </p>
        ) : (
          <ol className="grid">
            {recent.map(({ problem, topic, sheet, completedAt }) => (
              <li
                key={problem.id}
                className="grid gap-0.5 border-t py-2.5 first:border-t-0 first:pt-0"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <a
                    href={sheetTopicHref(
                      sheet.slug,
                      topic.subjectSlug,
                      topic.slug,
                    )}
                    className="min-w-0 rounded-sm text-sm font-medium break-words underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    {problem.title}
                  </a>
                  <time
                    dateTime={completedAt.toISOString()}
                    className="shrink-0 font-mono text-[11px] text-muted-foreground"
                  >
                    {dateFormat.format(completedAt)}
                  </time>
                </div>
                <p className="font-mono text-[11px] text-muted-foreground">
                  {sheet.title} · {topic.title}
                </p>
              </li>
            ))}
          </ol>
        )}
      </Section>
    </div>
  );
}
