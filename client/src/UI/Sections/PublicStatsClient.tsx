"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { PUBLIC_API_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";
import type { GitHubStatsSummary } from "@/Infrastructure/Analytics/GitHubStatsService";
import {
  RankedMetricCard,
  TrafficSeriesChart,
} from "@/UI/Admin/Analytics/AnalyticsCharts";
import type {
  RankedMetric,
  TimeBucket,
} from "@/UI/Admin/Analytics/AnalyticsTypes";
import { GitHubStatsSection } from "@/UI/Sections/GitHubStatsSection";

export interface PublicSiteAnalytics {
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

interface PublicStatsPayload {
  site: PublicSiteAnalytics;
  github: GitHubStatsSummary | null;
  siteOffline?: boolean;
}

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
  const [payload, setPayload] = useState<PublicStatsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(PUBLIC_API_ROUTES.analyticsPublic("all"), {
        cache: "no-store",
      });
      const json = (await res.json()) as {
        data?: PublicStatsPayload;
        error?: string;
      };
      if (!res.ok || !json.data) {
        setError(json.error || "Could not load public stats right now.");
        return;
      }
      setPayload(json.data);
    } catch {
      setError("Could not reach the stats service. Please tap Refresh.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  const data = payload?.site ?? null;

  return (
    <div className="relative z-[2] space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-rule py-3">
        <span className="font-mono text-[0.74rem] text-ink-soft">
          All-time cookieless analytics — public pages, visitor countries &amp;
          GitHub stats
        </span>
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
                sub: "All-time public",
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

          {payload?.github ? (
            <GitHubStatsSection github={payload.github} />
          ) : null}
        </>
      ) : null}
    </div>
  );
}
