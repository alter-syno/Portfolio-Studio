"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { ADMIN_CLIENT_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";
import {
  RankedMetricCard,
  TrafficSeriesChart,
} from "@/UI/Admin/Analytics/AnalyticsCharts";
import { RecentVisitsTable } from "@/UI/Admin/Analytics/RecentVisitsTable";
import type {
  AnalyticsRange,
  AnalyticsScope,
  AnalyticsSummary,
} from "@/UI/Admin/Analytics/AnalyticsTypes";

const RANGES: { key: AnalyticsRange; label: string }[] = [
  { key: "24h", label: "24h" },
  { key: "7d", label: "7d" },
  { key: "30d", label: "30d" },
  { key: "90d", label: "90d" },
  { key: "all", label: "All" },
];

const SCOPES: { key: AnalyticsScope; label: string }[] = [
  { key: "all", label: "All Pages" },
  { key: "public", label: "Public" },
  { key: "admin", label: "Admin" },
];

const VISITS_PER_PAGE = 8;

function AnalyticsSkeleton() {
  return (
    <div aria-busy="true" className="space-y-5">
      <div className="grid grid-cols-2 gap-3 min-[768px]:grid-cols-3 min-[1024px]:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-[88px] animate-pulse rounded-[2px] border border-rule bg-paper-card"
          />
        ))}
      </div>
      <div className="h-[240px] animate-pulse rounded-[2px] border border-rule bg-paper-card" />
      <div className="grid grid-cols-1 gap-4 min-[861px]:grid-cols-2">
        <div className="h-[220px] animate-pulse rounded-[2px] border border-rule bg-paper-card" />
        <div className="h-[220px] animate-pulse rounded-[2px] border border-rule bg-paper-card" />
      </div>
    </div>
  );
}

export function AnalyticsPanel() {
  const [range, setRange] = useState<AnalyticsRange>("7d");
  const [scope, setScope] = useState<AnalyticsScope>("all");
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(ADMIN_CLIENT_ROUTES.apiAnalytics(range, scope), {
        cache: "no-store",
      });
      const json = (await res.json()) as {
        data?: AnalyticsSummary;
        error?: string;
      };
      if (!res.ok || !json.data) {
        setError(json.error || "Could not load site traffic stats right now.");
        return;
      }
      setData(json.data);
      setPage(1);
    } catch {
      setError("Network error while loading site traffic stats.");
    } finally {
      setLoading(false);
    }
  }, [range, scope]);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  return (
    <div className="fade-up space-y-5" style={{ ["--step" as string]: 0 }}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-4">
        <div>
          <h2 className="m-0 font-display text-[1.85rem] leading-none font-normal text-ink">
            Site <em className="font-serif italic">Analytics</em>
          </h2>
          <p className="mt-1.5 mb-0 font-mono text-[0.76rem] text-ink-muted">
            Live pageviews, unique visitors, referrers, devices, and visitor IPs
            across public &amp; admin pages
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-[2px] border border-rule bg-paper-card p-0.5">
            {SCOPES.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => setScope(s.key)}
                className={`cursor-pointer rounded-[2px] border-0 px-2.5 py-1 font-mono text-[0.72rem] transition-colors ${
                  scope === s.key
                    ? "bg-ink text-paper"
                    : "bg-transparent text-ink-soft hover:text-ink"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-[2px] border border-rule bg-paper-card p-0.5">
            {RANGES.map((r) => (
              <button
                key={r.key}
                type="button"
                onClick={() => setRange(r.key)}
                className={`cursor-pointer rounded-[2px] border-0 px-2.5 py-1 font-mono text-[0.72rem] transition-colors ${
                  range === r.key
                    ? "bg-ink text-paper"
                    : "bg-transparent text-ink-soft hover:text-ink"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void loadStats()}
            disabled={loading}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-ink bg-paper px-3 py-1.5 font-mono text-[0.74rem] text-ink hover:bg-paper-hover disabled:opacity-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-[2px] border border-maroon bg-maroon/10 px-4 py-3 font-mono text-[0.8rem] text-maroon"
        >
          {error}
        </div>
      ) : null}

      {loading && !data ? (
        <AnalyticsSkeleton />
      ) : data ? (
        <>
          <div className="grid grid-cols-2 gap-3 min-[768px]:grid-cols-3 min-[1024px]:grid-cols-6">
            {[
              {
                label: "Pageviews",
                value: String(data.totalPageviews),
                sub: `${data.publicViews} public · ${data.adminViews} admin`,
              },
              {
                label: "Unique Visitors",
                value: String(data.uniqueVisitors),
                sub: "Daily unique",
              },
              {
                label: "Unique IPs",
                value: String(data.uniqueIps),
                sub: "Distinct addresses",
              },
              {
                label: "Sessions",
                value: String(data.totalSessions),
                sub: `${data.avgViewsPerSession} views / visit`,
              },
              {
                label: "Bounce Rate",
                value: `${data.bounceRate}%`,
                sub: "Single-page visits",
              },
              {
                label: "Avg Time",
                value: `${data.avgDurationSec}s`,
                sub: "Per pageview",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-[2px] border border-rule bg-paper-card p-3.5"
              >
                <div className="font-mono text-[0.66rem] uppercase tracking-[0.07em] text-ink-muted">
                  {stat.label}
                </div>
                <div className="mt-1 font-display text-[1.8rem] leading-none text-ink">
                  {stat.value}
                </div>
                <div className="mt-1.5 truncate font-mono text-[0.66rem] text-ink-soft">
                  {stat.sub}
                </div>
              </div>
            ))}
          </div>

          <TrafficSeriesChart series={data.series} />

          <div className="grid grid-cols-1 gap-4 min-[861px]:grid-cols-2">
            <RankedMetricCard title="Top Pages" items={data.topPages} />
            <RankedMetricCard title="Top Referrers" items={data.topReferrers} />
          </div>

          <div className="grid grid-cols-1 gap-4 min-[768px]:grid-cols-2 min-[1024px]:grid-cols-4">
            <RankedMetricCard title="Devices" items={data.devices} />
            <RankedMetricCard title="Browsers" items={data.browsers} />
            <RankedMetricCard
              title="Operating Systems"
              items={data.operatingSystems}
            />
            <RankedMetricCard title="Locations" items={data.countries} />
          </div>

          <RecentVisitsTable
            visits={data.recentVisits}
            page={page}
            pageSize={VISITS_PER_PAGE}
            onPageChange={setPage}
          />
        </>
      ) : null}
    </div>
  );
}
