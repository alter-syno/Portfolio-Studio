import { NextResponse } from "next/server";
import { createRustApiClient } from "@/Infrastructure/Http/RustApiClient";
import { RUST_API_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";
import { gitHubStatsService } from "@/Infrastructure/Analytics/GitHubStatsService";

export const dynamic = "force-dynamic";

export async function GET() {
  const client = createRustApiClient();

  const [siteResult, githubResult] = await Promise.allSettled([
    client.request<unknown>({
      method: "GET",
      path: RUST_API_ROUTES.analyticsPublic("all"),
    }),
    gitHubStatsService.getStats(),
  ]);

  const site =
    siteResult.status === "fulfilled"
      ? siteResult.value
      : {
          range: "all",
          totalPageviews: 0,
          uniqueVisitors: 0,
          totalSessions: 0,
          bounceRate: 0,
          avgViewsPerSession: 0,
          series: [],
          topPages: [],
          countries: [],
        };

  const github =
    githubResult.status === "fulfilled" ? githubResult.value : null;

  return NextResponse.json(
    {
      data: {
        site,
        github,
        siteOffline: siteResult.status === "rejected",
      },
    },
    { status: 200 }
  );
}
