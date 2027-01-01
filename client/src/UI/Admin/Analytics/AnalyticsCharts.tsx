"use client";

import type {
  RankedMetric,
  TimeBucket,
} from "@/UI/Admin/Analytics/AnalyticsTypes";
import { Tooltip } from "@/UI/Common/Tooltip";

export function TrafficSeriesChart({ series }: { series: TimeBucket[] }) {
  if (series.length === 0) {
    return (
      <div className="rounded-[2px] border border-rule bg-paper-card p-6 text-center font-mono text-[0.8rem] text-ink-muted">
        No traffic recorded in this time range yet. Browse a few pages and
        refresh.
      </div>
    );
  }

  const maxViews = Math.max(1, ...series.map((s) => s.pageviews));

  return (
    <div className="rounded-[2px] border border-rule bg-paper-card p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="m-0 font-serif text-[1.15rem] font-normal text-ink">
            Traffic Over Time
          </h3>
          <p className="mt-0.5 mb-0 font-mono text-[0.72rem] text-ink-muted">
            Pageviews (dark) and unique visitors (terracotta)
          </p>
        </div>
        <div className="flex items-center gap-4 font-mono text-[0.7rem] text-ink-soft">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[1px] bg-ink" />
            Views
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[1px] bg-accent" />
            Visitors
          </span>
        </div>
      </div>

      <div className="flex h-[170px] items-end gap-1.5 overflow-x-auto overflow-y-visible border-b border-rule pt-8 pb-2">
        {series.map((bucket, idx) => {
          const viewPct = Math.max(
            6,
            Math.round((bucket.pageviews / maxViews) * 100)
          );
          const visPct = Math.max(
            4,
            Math.round((bucket.visitors / maxViews) * 100)
          );
          const shortLabel =
            bucket.label.length > 10
              ? bucket.label.slice(11, 16)
              : bucket.label.slice(5);
          const align =
            idx < 2 ? "start" : idx > series.length - 3 ? "end" : "center";

          return (
            <Tooltip
              key={bucket.label}
              align={align}
              className="flex h-full min-w-[26px] flex-1"
              content={
                <span>
                  <strong>{bucket.label}</strong>:{" "}
                  <span className="text-paper/80">
                    {bucket.pageviews} views · {bucket.visitors} visitors
                  </span>
                </span>
              }
            >
              <div className="group flex h-full w-full flex-col items-center justify-end gap-1">
                <div className="flex h-full w-full items-end justify-center gap-0.5">
                  <div
                    className="w-1/2 max-w-[14px] rounded-t-[1px] bg-ink/85 transition-opacity group-hover:opacity-100"
                    style={{ height: `${viewPct}%` }}
                  />
                  <div
                    className="w-1/2 max-w-[14px] rounded-t-[1px] bg-accent/90 transition-opacity group-hover:opacity-100"
                    style={{ height: `${visPct}%` }}
                  />
                </div>
                <span className="font-mono text-[0.62rem] text-ink-muted">
                  {shortLabel}
                </span>
              </div>
            </Tooltip>
          );
        })}
      </div>
    </div>
  );
}

export function RankedMetricCard({
  title,
  items,
  emptyLabel = "No data yet",
}: {
  title: string;
  items: RankedMetric[];
  emptyLabel?: string;
}) {
  const maxViews = Math.max(1, ...items.map((i) => i.views));

  return (
    <div className="rounded-[2px] border border-rule bg-paper-card p-5">
      <div className="mb-3 flex items-center justify-between border-b border-rule pb-2">
        <h3 className="m-0 font-serif text-[1.08rem] font-normal text-ink">
          {title}
        </h3>
        <span className="font-mono text-[0.66rem] uppercase tracking-[0.06em] text-ink-muted">
          Views / Uniq
        </span>
      </div>

      {items.length === 0 ? (
        <p className="m-0 py-4 text-center font-mono text-[0.76rem] text-ink-muted">
          {emptyLabel}
        </p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
          {items.map((item) => {
            const pct = Math.max(4, Math.round((item.views / maxViews) * 100));
            return (
              <li
                key={item.label}
                className="relative overflow-hidden rounded-[2px] px-2 py-1.5"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 bg-accent-tint"
                  style={{ width: `${pct}%` }}
                />
                <div className="relative z-[1] flex items-center justify-between gap-2 font-mono text-[0.76rem]">
                  <span className="flex min-w-0 items-center gap-1.5 truncate text-ink">
                    <span className="truncate">{item.label}</span>
                    {item.pageGroup ? (
                      <span
                        className={`shrink-0 rounded-[2px] border px-1 py-0.2 text-[0.6rem] uppercase ${
                          item.pageGroup === "admin"
                            ? "border-maroon/40 text-maroon"
                            : "border-forest/40 text-forest"
                        }`}
                      >
                        {item.pageGroup}
                      </span>
                    ) : null}
                  </span>
                  <span className="shrink-0 text-ink-soft">
                    <strong className="font-medium text-ink">
                      {item.views}
                    </strong>
                    <span className="mx-1 text-ink-muted">/</span>
                    <span>{item.visitors}</span>
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
