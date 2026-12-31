import Link from "next/link";
import {
  CornerSprig,
  HeroBotanicalBranch,
  PottedBotanical,
} from "@/UI/Decorations/BotanicalPlants";
import { SparkleIcon } from "@/UI/Decorations/Icons";
import { ContentCurves } from "@/UI/Decorations/Orbits";

export default function NotFoundPage() {
  return (
    <div className="fixed inset-0 z-[80] flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-paper px-[var(--gutter)] py-12 text-center [background-image:linear-gradient(to_right,var(--grid)_1px,transparent_1px),linear-gradient(to_bottom,var(--grid)_1px,transparent_1px)] [background-size:120px_120px]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <ContentCurves />
        <HeroBotanicalBranch className="top-12 left-4 opacity-[0.14]" />
        <CornerSprig className="top-10 right-6 opacity-[0.15]" />
        <PottedBotanical className="right-8 bottom-4 opacity-[0.14]" />
      </div>

      <div className="relative z-[4] flex max-w-lg flex-col items-center rounded-[2px] border border-rule bg-paper/92 px-8 py-10 shadow-[8px_10px_0_var(--ink)] backdrop-blur-[2px]">
        <SparkleIcon className="hero-sparkle mb-3 h-7 w-7 text-accent" />

        <span
          className="fade-up font-mono text-[0.7rem] uppercase tracking-[0.14em] text-ink-muted"
          style={{ ["--step" as string]: 0 }}
        >
          ERROR 404 / PAGE NOT FOUND
        </span>

        <h1
          className="fade-up mt-2 mb-0 font-display text-[clamp(4.2rem,12vw,7.5rem)] leading-[0.88] font-normal tracking-[-0.04em] text-ink"
          style={{ ["--step" as string]: 1 }}
        >
          404
        </h1>

        <div
          className="fade-up my-5 h-[1.5px] w-14 bg-ink"
          style={{ ["--step" as string]: 2 }}
          aria-hidden="true"
        />

        <p
          className="fade-up m-0 font-serif text-[clamp(1.2rem,2.2vw,1.55rem)] leading-[1.35] text-ink"
          style={{ ["--step" as string]: 2 }}
        >
          This page drifted off the <em className="italic">map.</em>
        </p>

        <p
          className="fade-up mt-3 mb-7 font-mono text-[0.82rem] leading-[1.7] text-ink-soft"
          style={{ ["--step" as string]: 3 }}
        >
          The page you&apos;re looking for doesn&apos;t exist or may have moved.
        </p>

        <div
          className="fade-up flex flex-wrap items-center justify-center gap-x-6 gap-y-3"
          style={{ ["--step" as string]: 4 }}
        >
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-[2px] border border-ink bg-ink px-5 py-2.5 font-mono text-[0.82rem] text-paper transition-opacity hover:opacity-90"
          >
            ← Back to home
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 font-mono text-[0.82rem] text-ink underline decoration-1 underline-offset-[6px] transition-all hover:text-accent hover:underline-offset-[9px]"
          >
            Contact me →
          </Link>
        </div>
      </div>
    </div>
  );
}
