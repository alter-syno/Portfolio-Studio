import type { Metadata } from "next";
import Link from "next/link";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
} from "@/Config/SeoHelpers";
import { CornerSprig } from "@/UI/Decorations/BotanicalPlants";
import { GoLogo, RustLogo } from "@/UI/Decorations/LangLogos";
import { Reveal } from "@/UI/Decorations/Reveal";
import { portfolioDataService } from "@/Services/PortfolioDataService";

export async function generateMetadata(): Promise<Metadata> {
  const { profile, studyTracks } = await portfolioDataService.getBundle();
  const trackNames = studyTracks.map((t) => t.name).filter(Boolean);
  const focusSummary =
    trackNames.length > 0 ? trackNames.join(" & ") : profile.nextUp.event;
  const description = `What ${profile.fullName} is learning and building next: ${focusSummary} — upcoming technical tracks, experiments, and roadmap notes.`;

  return buildPageMetadata({
    title: `Next Up — ${focusSummary}`,
    ogTitle: `Next Up — ${focusSummary} | ${profile.fullName}`,
    description,
    path: "/nextup",
    ogImage: "/og/nextup.png?v=3",
    ogAlt: `Next Up — Learning Roadmap & Upcoming Builds by ${profile.fullName}`,
    iconUrl: "/icons/nextup.png?v=2",
    iconType: "image/png",
    keywords: [
      ...trackNames,
      "Developer Learning Roadmap",
      "Next Up",
      "Upcoming Software Builds",
    ],
  });
}

export default async function NextUpPage() {
  const { profile, studyTracks, comparisonRows } =
    await portfolioDataService.getBundle();
  const trackNames = studyTracks.map((t) => t.name).filter(Boolean);
  const focusSummary =
    trackNames.length > 0 ? trackNames.join(" & ") : profile.nextUp.event;
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Next Up", path: "/nextup" },
  ]);
  const pageJsonLd = buildWebPageJsonLd({
    type: "WebPage",
    name: `Next Up — ${focusSummary}`,
    description: `What ${profile.fullName} is learning and building next: ${focusSummary}.`,
    path: "/nextup",
    ogImage: "/og/nextup.png?v=3",
  });
  return (
    <div className="relative mx-auto w-full max-w-[var(--maxw)] px-[var(--gutter)] pt-5 pb-[60px]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([breadcrumbJsonLd, pageJsonLd]),
        }}
      />
      <CornerSprig />
      <div className="relative z-[2] mt-[30px] mb-[30px] flex flex-col gap-2.5 min-[861px]:mt-[50px] min-[861px]:mb-10">
        <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
          NEXT UP · JANUARY 2027
        </span>
        <h1 className="m-0 font-display text-[clamp(2.6rem,6vw,5rem)] leading-none font-normal tracking-[-0.025em] text-ink">
          Rust &amp; <em className="font-serif italic">Go</em>
        </h1>
      </div>

      <section className="grid grid-cols-1 items-center gap-6 rounded-[2px] border border-rule bg-paper-deep p-[clamp(26px,4vw,44px)] min-[861px]:grid-cols-[auto_1fr] min-[861px]:gap-11">
        <div
          className="flex w-full items-center justify-center gap-[18px] min-[861px]:w-auto min-[861px]:justify-start"
          aria-label="Go and Rust logos"
        >
          <div className="tone-navy flex h-[88px] w-[88px] items-center justify-center rounded-[2px] border border-rule bg-paper p-3 text-ink min-[861px]:h-28 min-[861px]:w-28 min-[861px]:p-4">
            <GoLogo className="h-auto w-[64px] min-[861px]:w-[84px]" />
          </div>
          <span
            className="font-serif text-[2rem] italic text-ink-muted"
            aria-hidden="true"
          >
            &amp;
          </span>
          <div className="tone-brown flex h-[88px] w-[88px] items-center justify-center rounded-[2px] border border-rule bg-paper p-3 text-ink min-[861px]:h-28 min-[861px]:w-28 min-[861px]:p-4">
            <RustLogo className="h-[58px] w-[58px] text-[#161513] min-[861px]:h-[72px] min-[861px]:w-[72px]" />
          </div>
        </div>

        <div className="flex flex-col gap-3.5 leading-[1.78] text-ink-soft">
          <p className="m-0">
            Starting <strong>January 2027</strong>, my main learning focus is{" "}
            <strong>Go</strong> and <strong>Rust</strong> — moving lower in the
            stack after two years of shipping web, mobile, and AI apps with
            TypeScript, Python, PHP, Java, and C#.
          </p>
          <p className="m-0">
            The goal is practical fluency, not just reading syntax: understand
            how each language handles memory, concurrency, and error handling,
            then build and benchmark real services and CLI tools in both.
          </p>
          <div className="mt-6 flex flex-wrap gap-x-7 gap-y-3">
            <Link
              href="/tech-stack"
              className="inline-flex items-center gap-1.5 font-mono text-[0.92rem] font-medium text-ink underline decoration-1 underline-offset-[6px] transition-all duration-300 ease-[var(--ease)] hover:text-accent hover:underline-offset-[9px]"
            >
              View current tech stack →
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-mono text-[0.92rem] font-normal text-ink-soft underline decoration-1 underline-offset-[6px] transition-all duration-300 ease-[var(--ease)] hover:text-accent hover:underline-offset-[9px]"
            >
              ← Back to home
            </Link>
          </div>
        </div>
      </section>

      <Reveal>
        <div className="relative z-[2] mt-[90px] mb-[30px] flex flex-col gap-2.5 min-[861px]:mt-[130px] min-[861px]:mb-10">
          <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
            01 / STUDY PLAN
          </span>
          <h2 className="m-0 font-display text-[clamp(2.6rem,6vw,5rem)] leading-none font-normal tracking-[-0.025em] text-ink">
            Two languages, <em className="font-serif italic">two strengths</em>
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 min-[861px]:grid-cols-2">
          {studyTracks.map((track) => (
            <article
              key={track.id}
              className={`flex flex-col gap-[18px] rounded-[2px] border border-rule border-t-[3px] border-t-[var(--tone,var(--ink))] bg-paper-card p-[clamp(24px,3vw,34px)] tone-${track.tone}`}
            >
              <div className="flex items-center gap-4">
                <div className="grid h-16 w-16 shrink-0 place-items-center rounded-[2px] border border-rule bg-paper">
                  {track.id === "go" ? (
                    <GoLogo className="h-auto w-12" />
                  ) : (
                    <RustLogo className="h-[42px] w-[42px] text-[#161513]" />
                  )}
                </div>
                <div>
                  <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
                    JANUARY 2027 TRACK
                  </span>
                  <h3 className="mt-1 mb-0 font-serif text-[1.65rem] leading-[1.15] font-normal text-ink">
                    {track.name}
                  </h3>
                </div>
              </div>

              <p className="m-0 font-serif text-[1.05rem] italic text-ink">
                {track.tagline}
              </p>
              <p className="m-0 text-[0.9rem] leading-[1.68] text-ink-soft">
                {track.why}
              </p>

              <div className="flex flex-col gap-2 border-t border-rule pt-3">
                <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
                  CORE TOPICS
                </span>
                <ul className="m-0 flex list-disc flex-col gap-1.5 pl-[18px] text-[0.86rem] leading-[1.6] text-ink-soft">
                  {track.focusAreas.map((topic) => (
                    <li key={topic}>{topic}</li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col gap-2 border-t border-rule pt-3">
                <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
                  PLANNED BUILDS
                </span>
                <ul className="m-0 flex list-disc flex-col gap-1.5 pl-[18px] text-[0.86rem] leading-[1.6] text-ink-soft">
                  {track.buildTargets.map((build) => (
                    <li key={build}>{build}</li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col gap-2 border-t border-rule pt-3">
                <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
                  PRIMARY REFERENCES
                </span>
                <div className="flex flex-wrap gap-x-5 gap-y-2.5">
                  {track.resources.map((res) => (
                    <a
                      key={res.url}
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-mono text-[0.92rem] font-normal text-ink-soft underline decoration-1 underline-offset-[6px] transition-all duration-300 ease-[var(--ease)] hover:text-accent hover:underline-offset-[9px]"
                    >
                      {res.label} ↗
                    </a>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </Reveal>

      <Reveal>
        <div className="relative z-[2] mt-[90px] mb-[30px] flex flex-col gap-2.5 min-[861px]:mt-[130px] min-[861px]:mb-10">
          <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
            02 / SIDE BY SIDE
          </span>
          <h2 className="m-0 font-display text-[clamp(2.6rem,6vw,5rem)] leading-none font-normal tracking-[-0.025em] text-ink">
            How I&apos;m comparing <em className="font-serif italic">both</em>
          </h2>
        </div>

        <ul className="relative z-[2] m-0 list-none border-t border-rule p-0">
          {comparisonRows.map((row, idx) => (
            <li
              key={row.dimension}
              className={`index-item group relative border-b border-rule ${idx % 2 === 0 ? "tone-navy" : "tone-brown"}`}
            >
              <div className="grid grid-cols-1 items-start gap-3 py-[18px] pr-2 pl-1 transition-[padding-left,background-color] duration-300 ease-[var(--ease)] group-hover:bg-paper-hover group-hover:pl-[22px] min-[861px]:grid-cols-[180px_1fr_1fr] min-[861px]:gap-5 min-[861px]:py-[22px]">
                <div className="flex flex-col gap-1">
                  <span className="font-display text-[1.2rem] leading-none text-[var(--tone,var(--forest))] min-[861px]:text-[1.5rem]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
                    {row.dimension}
                  </span>
                </div>

                <div>
                  <span className="mb-1 inline-block font-mono text-[0.7rem] uppercase tracking-[0.08em] text-[var(--tone,var(--ink-muted))]">
                    GO
                  </span>
                  <p className="m-0 text-[0.88rem] leading-[1.6] text-ink-soft">
                    {row.go}
                  </p>
                </div>

                <div>
                  <span className="mb-1 inline-block font-mono text-[0.7rem] uppercase tracking-[0.08em] text-[var(--tone,var(--ink-muted))]">
                    RUST
                  </span>
                  <p className="m-0 text-[0.88rem] leading-[1.6] text-ink-soft">
                    {row.rust}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Reveal>
    </div>
  );
}
