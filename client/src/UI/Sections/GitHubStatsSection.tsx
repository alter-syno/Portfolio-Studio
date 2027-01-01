"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, GitFork, Star } from "lucide-react";
import type {
  GitHubRepoSummary,
  GitHubStatsSummary,
} from "@/Infrastructure/Analytics/GitHubStatsService";
import { RankedMetricCard } from "@/UI/Admin/Analytics/AnalyticsCharts";
import { GitHubContributionGrid } from "@/UI/Sections/GitHubContributionGrid";

const MOBILE_REPOS_PER_PAGE = 5;

function RepoCard({ repo }: { repo: GitHubRepoSummary }) {
  return (
    <a
      href={repo.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex flex-col justify-between rounded-[2px] border border-rule bg-paper p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-ink"
    >
      <div>
        <div className="truncate font-serif text-[0.98rem] text-ink">
          {repo.name}
        </div>
        <p className="mt-1 mb-0 line-clamp-2 font-mono text-[0.7rem] leading-relaxed text-ink-soft">
          {repo.description}
        </p>
      </div>
      <div className="mt-3 flex items-center justify-between font-mono text-[0.68rem] text-ink-muted">
        <span>{repo.language}</span>
        <span className="inline-flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1">
            <Star className="h-3 w-3 text-accent" />
            {repo.stars}
          </span>
          <span className="inline-flex items-center gap-1">
            <GitFork className="h-3 w-3" />
            {repo.forks}
          </span>
        </span>
      </div>
    </a>
  );
}

export function GitHubStatsSection({ github }: { github: GitHubStatsSummary }) {
  const [mobilePage, setMobilePage] = useState(1);

  const kpis = [
    {
      label: "Public Repos",
      value: String(github.publicRepos),
      sub: `@${github.username}`,
    },
    {
      label: "Total Stars",
      value: String(github.totalStars),
      sub: "Across repositories",
    },
    {
      label: "Total Forks",
      value: String(github.totalForks),
      sub: "Community forks",
    },
    {
      label: "Followers",
      value: String(github.followers),
      sub: `${github.following} following`,
    },
    ...(github.contributionsLastYear > 0
      ? [
          {
            label: "Contributions",
            value: String(github.contributionsLastYear),
            sub: "Past 12 months",
          },
        ]
      : []),
  ];

  const totalMobilePages = Math.max(
    1,
    Math.ceil(github.topRepos.length / MOBILE_REPOS_PER_PAGE)
  );
  const safeMobilePage = Math.min(mobilePage, totalMobilePages);
  const mobileRepos = github.topRepos.slice(
    (safeMobilePage - 1) * MOBILE_REPOS_PER_PAGE,
    safeMobilePage * MOBILE_REPOS_PER_PAGE
  );

  return (
    <section className="space-y-5 border-t border-rule pt-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="font-mono text-[0.68rem] uppercase tracking-[0.09em] text-ink-muted">
            GITHUB ACTIVITY
          </span>
          <h2 className="mt-1 mb-0 font-display text-[clamp(1.9rem,4vw,2.8rem)] leading-none font-normal text-ink">
            GitHub <em className="font-serif italic">stats</em>
          </h2>
        </div>
        <a
          href={github.profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono text-[0.82rem] text-ink underline decoration-1 underline-offset-[5px] hover:text-accent"
        >
          @{github.username} ↗
        </a>
      </div>

      <div
        className={`grid grid-cols-2 gap-3 ${
          kpis.length >= 5
            ? "min-[768px]:grid-cols-5"
            : "min-[768px]:grid-cols-4"
        }`}
      >
        {kpis.map((stat) => (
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

      <GitHubContributionGrid
        weeks={github.contributionWeeks}
        total={github.contributionsLastYear}
      />

      <div className="grid grid-cols-1 gap-5 min-[861px]:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <RankedMetricCard
          title="Top Languages (Repos)"
          items={github.topLanguages}
          emptyLabel="No languages detected"
        />

        <div className="rounded-[2px] border border-rule bg-paper-card p-5">
          <div className="mb-3 flex items-center justify-between border-b border-rule pb-2">
            <h3 className="m-0 font-serif text-[1.08rem] font-normal text-ink">
              Top Public Repositories
            </h3>
            <span className="font-mono text-[0.66rem] uppercase tracking-[0.06em] text-ink-muted">
              Stars / Forks
            </span>
          </div>

          <div className="hidden grid-cols-2 gap-3 min-[640px]:grid">
            {github.topRepos.map((repo) => (
              <RepoCard key={repo.name} repo={repo} />
            ))}
          </div>

          <div className="space-y-3 min-[640px]:hidden">
            <div className="grid grid-cols-1 gap-3">
              {mobileRepos.map((repo) => (
                <RepoCard key={repo.name} repo={repo} />
              ))}
            </div>

            {totalMobilePages > 1 ? (
              <div className="flex items-center justify-between border-t border-rule pt-3 font-mono text-[0.72rem] text-ink-muted">
                <button
                  type="button"
                  onClick={() => setMobilePage((p) => Math.max(1, p - 1))}
                  disabled={safeMobilePage <= 1}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-rule bg-paper px-2.5 py-1 text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Prev</span>
                </button>
                <span>
                  Page {safeMobilePage} of {totalMobilePages}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setMobilePage((p) => Math.min(totalMobilePages, p + 1))
                  }
                  disabled={safeMobilePage >= totalMobilePages}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-rule bg-paper px-2.5 py-1 text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
