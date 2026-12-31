import type { Metadata } from "next";
import {
  CornerSprig,
  HeroBotanicalBranch,
  PottedBotanical,
} from "@/UI/Decorations/BotanicalPlants";
import { SparkleIcon } from "@/UI/Decorations/Icons";
import { ContentCurves } from "@/UI/Decorations/Orbits";
import { PublicStatsClient } from "@/UI/Sections/PublicStatsClient";

export const metadata: Metadata = {
  title: "Stats — Public Analytics",
  description:
    "Open, privacy-friendly public traffic statistics for Jhon Ladines' portfolio—showing public pageviews and country totals with zero personal data.",
  alternates: { canonical: "/stats" },
  icons: {
    icon: [{ url: "/icons/stats.svg?v=2", type: "image/svg+xml" }],
    shortcut: ["/icons/stats.svg?v=2"],
    apple: [{ url: "/icons/stats.svg?v=2", type: "image/svg+xml" }],
  },
};

export default function PublicStatsPage() {
  return (
    <div className="relative mx-auto w-full max-w-[var(--maxw)] px-[var(--gutter)] pt-5 pb-[60px]">
      <ContentCurves />
      <HeroBotanicalBranch className="opacity-[0.1]" />
      <CornerSprig />
      <PottedBotanical className="opacity-[0.12]" />

      <div className="relative z-[2] mt-[30px] mb-[30px] flex flex-col gap-2.5 min-[861px]:mt-[50px] min-[861px]:mb-10">
        <span className="inline-flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
          <SparkleIcon className="h-3.5 w-3.5 text-accent" />
          <span>07 / PUBLIC ANALYTICS</span>
        </span>
        <h1 className="m-0 font-display text-[clamp(2.6rem,6vw,5rem)] leading-none font-normal tracking-[-0.025em] text-ink">
          Site <em className="font-serif italic">stats</em>
        </h1>
        <p className="mt-2 mb-0 max-w-2xl leading-[1.75] text-ink-soft">
          Open, cookieless analytics for public portfolio pages and visitor
          countries—no IP addresses, no private routes, and no personal data.
        </p>
      </div>

      <PublicStatsClient />
    </div>
  );
}
