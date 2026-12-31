"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { PUBLIC_API_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";
import {
  RankedMetricCard,
  TrafficSeriesChart,
} from "@/UI/Admin/Analytics/AnalyticsCharts";
import type {
  AnalyticsRange,
  RankedMetric,
  TimeBucket,
} from "@/UI/Admin/Analytics/AnalyticsTypes";

export interface PublicAnalyticsData {
  range: string;
  totalPageviews: number;
  uniqueVisitors: number;
  totalSessions: number;
  bounceRate: number;
  avgViewsPerSession: number;
  series: TimeBucket[];
  topPages: RankedMetric[];
  countries: RankedMetric[];
}

const RANGES: { key: AnalyticsRange; label: string }[] = [
  { key: "24h", label: "24h" },
  { key: "7d", label: "7d" },
  { key: "30d", label: "30d" },
  { key: "90d", label: "90d" },
  { key: "all", label: "All" },
];

function StatsSkeleton() {
  return (
    <div aria-busy="true" className="space-y-5">
      <div className="grid grid-cols-2 gap-3 min-[768px]:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-[88px] animate-pulse rounded-[2px] border border-rule bg-paper-card"
          />
        ))}
      </div>
      <div className="h-[235px] animate-pulse rounded-[2px] border border-rule bg-paper-card" />
      <div className="grid grid-cols-1 gap-4 min-[861px]:grid-cols-2">
        <div className="h-[220px] animate-pulse rounded-[2px] border border-rule bg-paper-card" />
        <div className="h-[220px] animate-pulse rounded-[2px] border border-rule bg-paper-card" />
      </div>
    </div>
  );
}

export function PublicStatsClient() {
  const [range, setRange] = useState<AnalyticsRange>("7d");
  const [data, setData] = useState<PublicAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(PUBLIC_API_ROUTES.analyticsPublic(range), {
        cache: "no-store",
      });
      const json = (await res.json()) as {
        data?: PublicAnalyticsData;
        error?: string;
      };
      if (!res.ok || !json.data) {
        setError(json.error || "Could not load public stats right now.");
        return;
      }
      setData(json.data);
    } catch {
      setError("Network error while loading public stats.");
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  return (
    <div className="relative z-[2] space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-rule py-3">
        <span className="font-mono text-[0.74rem] text-ink-soft">
          Cookieless, privacy-first stats — public pages &amp; country totals
          only
        </span>
        <div className="flex flex-wrap items-center gap-2">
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
        <StatsSkeleton />
      ) : data ? (
        <>
          <div className="grid grid-cols-2 gap-3 min-[768px]:grid-cols-5">
            {[
              {
                label: "Pageviews",
                value: String(data.totalPageviews),
                sub: "Public routes",
              },
              {
                label: "Unique Visitors",
                value: String(data.uniqueVisitors),
                sub: "Daily unique",
              },
              {
                label: "Sessions",
                value: String(data.totalSessions),
                sub: "Total visits",
              },
              {
                label: "Views / Visit",
                value: String(data.avgViewsPerSession),
                sub: "Average depth",
              },
              {
                label: "Bounce Rate",
                value: `${data.bounceRate}%`,
                sub: "Single-page visits",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-[2px] border border-rule bg-paper-card p-4"
              >
                <div className="font-mono text-[0.66rem] uppercase tracking-[0.07em] text-ink-muted">
                  {stat.label}
                </div>
                <div className="mt-1 font-display text-[1.9rem] leading-none text-ink">
                  {stat.value}
                </div>
                <div className="mt-1.5 font-mono text-[0.66rem] text-ink-soft">
                  {stat.sub}
                </div>
              </div>
            ))}
          </div>

          <TrafficSeriesChart series={data.series} />

          <div className="grid grid-cols-1 gap-5 min-[861px]:grid-cols-2">
            <RankedMetricCard
              title="Top Public Pages"
              items={data.topPages.map(({ label, views, visitors }) => ({
                label,
                views,
                visitors,
              }))}
            />
            <RankedMetricCard
              title="Visitor Countries"
              items={data.countries}
            />
          </div>
        </>
      ) : null}
    </div>
  );
}
