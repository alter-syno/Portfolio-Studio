export interface GitHubRepoSummary {
  name: string;
  description: string;
  url: string;
  language: string;
  stars: number;
  forks: number;
  updatedAt: string;
}

export interface GitHubLanguageMetric {
  label: string;
  views: number;
  visitors: number;
}

export interface GitHubContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface GitHubContributionWeek {
  days: GitHubContributionDay[];
}

export interface GitHubStatsSummary {
  username: string;
  profileUrl: string;
  publicRepos: number;
  followers: number;
  following: number;
  totalStars: number;
  totalForks: number;
  contributionsLastYear: number;
  contributionWeeks: GitHubContributionWeek[];
  topLanguages: GitHubLanguageMetric[];
  topRepos: GitHubRepoSummary[];
}

interface GhUserApi {
  login: string;
  html_url: string;
  public_repos: number;
  followers: number;
  following: number;
}

interface GhRepoApi {
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  updated_at: string;
}

class GitHubStatsService {
  private cache: { data: GitHubStatsSummary; expiresAt: number } | null = null;
  private readonly ttlMs = 5 * 60 * 1000;

  private buildHeaders(): Record<string, string> {
    const token = process.env.GITHUB_TOKEN?.trim();
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "User-Agent": "jhonladines-portfolio",
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    return headers;
  }

  private toLevel(count: number): 0 | 1 | 2 | 3 | 4 {
    if (count <= 0) return 0;
    if (count <= 2) return 1;
    if (count <= 5) return 2;
    if (count <= 10) return 3;
    return 4;
  }

  private async fetchYearlyContributions(
    username: string,
    headers: Record<string, string>
  ): Promise<{ total: number; weeks: GitHubContributionWeek[] }> {
    if (!headers.Authorization) return { total: 0, weeks: [] };
    try {
      const res = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({
          query:
            "query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}",
          variables: { login: username },
        }),
        cache: "no-store",
      });
      if (!res.ok) return { total: 0, weeks: [] };
      const json = (await res.json()) as {
        data?: {
          user?: {
            contributionsCollection?: {
              contributionCalendar?: {
                totalContributions?: number;
                weeks?: {
                  contributionDays: {
                    date: string;
                    contributionCount: number;
                  }[];
                }[];
              };
            };
          };
        };
      };
      const cal =
        json.data?.user?.contributionsCollection?.contributionCalendar;
      const total = cal?.totalContributions ?? 0;
      const weeks: GitHubContributionWeek[] = (cal?.weeks ?? []).map((w) => ({
        days: w.contributionDays.map((d) => ({
          date: d.date,
          count: d.contributionCount,
          level: this.toLevel(d.contributionCount),
        })),
      }));
      return { total, weeks };
    } catch {
      return { total: 0, weeks: [] };
    }
  }

  public async getStats(): Promise<GitHubStatsSummary | null> {
    if (this.cache && Date.now() < this.cache.expiresAt) {
      return this.cache.data;
    }

    const username = (process.env.GITHUB_USERNAME || "alter-syno").trim();
    const headers = this.buildHeaders();

    try {
      const [userRes, reposRes, contrib] = await Promise.all([
        fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
          headers,
          cache: "no-store",
        }),
        fetch(
          `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated&type=owner`,
          { headers, cache: "no-store" }
        ),
        this.fetchYearlyContributions(username, headers),
      ]);

      if (!userRes.ok) return null;
      const user = (await userRes.json()) as GhUserApi;
      const repos = reposRes.ok ? ((await reposRes.json()) as GhRepoApi[]) : [];

      const ownRepos = repos.filter((r) => !r.fork);
      const totalStars = ownRepos.reduce(
        (sum, r) => sum + (r.stargazers_count || 0),
        0
      );
      const totalForks = ownRepos.reduce(
        (sum, r) => sum + (r.forks_count || 0),
        0
      );

      const langCounts = new Map<string, number>();
      for (const repo of ownRepos) {
        if (!repo.language) continue;
        langCounts.set(repo.language, (langCounts.get(repo.language) ?? 0) + 1);
      }
      const topLanguages: GitHubLanguageMetric[] = Array.from(
        langCounts.entries()
      )
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .slice(0, 8)
        .map(([label, count]) => ({ label, views: count, visitors: count }));

      const topRepos: GitHubRepoSummary[] = [...ownRepos]
        .sort(
          (a, b) =>
            b.stargazers_count - a.stargazers_count ||
            b.updated_at.localeCompare(a.updated_at)
        )
        .slice(0, 10)
        .map((r) => ({
          name: r.name,
          description: r.description || "Open-source repository",
          url: r.html_url,
          language: r.language || "Code",
          stars: r.stargazers_count,
          forks: r.forks_count,
          updatedAt: r.updated_at,
        }));

      const data: GitHubStatsSummary = {
        username: user.login,
        profileUrl: user.html_url,
        publicRepos: user.public_repos,
        followers: user.followers,
        following: user.following,
        totalStars,
        totalForks,
        contributionsLastYear: contrib.total,
        contributionWeeks: contrib.weeks,
        topLanguages,
        topRepos,
      };

      this.cache = { data, expiresAt: Date.now() + this.ttlMs };
      return data;
    } catch {
      return null;
    }
  }
}

export const gitHubStatsService = new GitHubStatsService();
