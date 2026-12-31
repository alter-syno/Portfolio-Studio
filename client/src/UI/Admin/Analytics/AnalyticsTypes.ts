export type AnalyticsRange = "24h" | "7d" | "30d" | "90d" | "all";
export type AnalyticsScope = "all" | "public" | "admin";

export interface TimeBucket {
  label: string;
  pageviews: number;
  visitors: number;
}

export interface RankedMetric {
  label: string;
  views: number;
  visitors: number;
  pageGroup?: string;
}

export interface RecentVisit {
  id: string;
  path: string;
  pageGroup: string;
  visitorIp: string;
  country: string;
  deviceType: string;
  browser: string;
  os: string;
  referrerDomain: string;
  screenSize: string;
  durationMs: number;
  createdAt: string;
}

export interface AnalyticsSummary {
  range: string;
  scope: string;
  totalPageviews: number;
  uniqueVisitors: number;
  uniqueIps: number;
  totalSessions: number;
  publicViews: number;
  adminViews: number;
  bounceRate: number;
  avgViewsPerSession: number;
  avgDurationSec: number;
  series: TimeBucket[];
  topPages: RankedMetric[];
  topReferrers: RankedMetric[];
  devices: RankedMetric[];
  browsers: RankedMetric[];
  operatingSystems: RankedMetric[];
  countries: RankedMetric[];
  recentVisits: RecentVisit[];
}
