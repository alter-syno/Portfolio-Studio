import type { Metadata } from "next";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
} from "@/Config/SeoHelpers";
import {
  CornerSprig,
  HeroBotanicalBranch,
  PottedBotanical,
} from "@/UI/Decorations/BotanicalPlants";
import { ContentCurves } from "@/UI/Decorations/Orbits";
import { PublicStatsClient } from "@/UI/Sections/PublicStatsClient";

const STATS_DESCRIPTION =
  "A simple, open look at how people explore Jhon Ladines' portfolio—popular pages, visitor countries, and live GitHub coding activity without collecting personal details.";

export const metadata: Metadata = buildPageMetadata({
  title: "Stats & Activity",
  ogTitle: "Site Stats & GitHub Activity — Jhon Ladines",
  description: STATS_DESCRIPTION,
  path: "/stats",
  ogImage: "/og/stats.png",
  ogAlt: "Site Stats & GitHub Activity — Jhon Ladines Portfolio",
  iconUrl: "/icons/stats.svg?v=2",
  iconType: "image/svg+xml",
  keywords: [
    "Portfolio Analytics",
    "GitHub Contributions",
    "Public Web Stats",
    "Open Analytics",
    "alter-syno GitHub",
  ],
});

export default function PublicStatsPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Stats & Activity", path: "/stats" },
  ]);
  const pageJsonLd = buildWebPageJsonLd({
    type: "WebPage",
    name: "Stats & Activity — Jhon Ladines",
    description: STATS_DESCRIPTION,
    path: "/stats",
    ogImage: "/og/stats.png",
  });

  return (
    <div className="relative mx-auto w-full max-w-[var(--maxw)] px-[var(--gutter)] pt-5 pb-[60px]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([breadcrumbJsonLd, pageJsonLd]),
        }}
      />
      <ContentCurves />
      <HeroBotanicalBranch className="opacity-[0.1]" />
      <CornerSprig />
      <PottedBotanical className="opacity-[0.12]" />

      <div className="relative z-[2] mt-[30px] mb-[30px] flex flex-col gap-2.5 min-[861px]:mt-[50px] min-[861px]:mb-10">
        <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
          07 / SITE STATS
        </span>
        <h1 className="m-0 font-display text-[clamp(2.6rem,6vw,5rem)] leading-none font-normal tracking-[-0.025em] text-ink">
          Numbers &amp; <em className="font-serif italic">activity</em>
        </h1>
        <p className="mt-2 mb-0 max-w-2xl leading-[1.75] text-ink-soft">
          A simple, open look at how people explore this site—popular pages,
          visitor countries, and my recent GitHub coding activity—without
          collecting personal details.
        </p>
      </div>

      <PublicStatsClient />
    </div>
  );
}
