import {
  CornerSprig,
  HeroBotanicalBranch,
  PottedBotanical,
} from "@/UI/Decorations/BotanicalPlants";
import { ContentCurves } from "@/UI/Decorations/Orbits";

export function StatsContentSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading site and GitHub stats"
      className="space-y-8"
    >
      <div className="grid grid-cols-2 gap-3 min-[768px]:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="rounded-[2px] border border-rule bg-paper-card p-4"
          >
            <div className="h-2.5 w-20 animate-pulse rounded-[2px] bg-ink/10" />
            <div className="mt-3 h-7 w-14 animate-pulse rounded-[2px] bg-ink/15" />
            <div className="mt-2.5 h-2.5 w-24 animate-pulse rounded-[2px] bg-ink/10" />
          </div>
        ))}
      </div>

      <div className="rounded-[2px] border border-rule bg-paper-card p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="space-y-2">
            <div className="h-4 w-36 animate-pulse rounded-[2px] bg-ink/15" />
            <div className="h-2.5 w-52 animate-pulse rounded-[2px] bg-ink/10" />
          </div>
          <div className="flex gap-3">
            <div className="h-3 w-12 animate-pulse rounded-[2px] bg-ink/10" />
            <div className="h-3 w-14 animate-pulse rounded-[2px] bg-ink/10" />
          </div>
        </div>
        <div className="flex h-[170px] items-end gap-2 border-b border-rule pb-2">
          {[38, 62, 48, 82, 55, 92, 66, 74, 42, 86, 58, 70].map((h, idx) => (
            <div
              key={idx}
              className="flex h-full flex-1 items-end justify-center gap-1"
            >
              <div
                className="w-1/2 max-w-[14px] animate-pulse rounded-t-[1px] bg-ink/15"
                style={{ height: `${h}%` }}
              />
              <div
                className="w-1/2 max-w-[14px] animate-pulse rounded-t-[1px] bg-accent/25"
                style={{ height: `${Math.max(18, h - 18)}%` }}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 min-[861px]:grid-cols-2">
        {Array.from({ length: 2 }).map((_, cIdx) => (
          <div
            key={cIdx}
            className="rounded-[2px] border border-rule bg-paper-card p-5"
          >
            <div className="mb-4 flex items-center justify-between border-b border-rule pb-2.5">
              <div className="h-4 w-32 animate-pulse rounded-[2px] bg-ink/15" />
              <div className="h-2.5 w-16 animate-pulse rounded-[2px] bg-ink/10" />
            </div>
            <div className="space-y-2.5">
              {[86, 68, 54, 42, 30].map((w, rIdx) => (
                <div
                  key={rIdx}
                  className="flex items-center justify-between rounded-[2px] bg-paper-deep/60 px-2.5 py-2"
                >
                  <div
                    className="h-3 animate-pulse rounded-[2px] bg-ink/12"
                    style={{ width: `${w}%` }}
                  />
                  <div className="h-3 w-10 animate-pulse rounded-[2px] bg-ink/12" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-5 border-t border-rule pt-8">
        <div className="flex items-end justify-between">
          <div className="space-y-2">
            <div className="h-2.5 w-28 animate-pulse rounded-[2px] bg-ink/10" />
            <div className="h-8 w-44 animate-pulse rounded-[2px] bg-ink/15" />
          </div>
          <div className="h-3.5 w-24 animate-pulse rounded-[2px] bg-ink/10" />
        </div>

        <div className="grid grid-cols-2 gap-3 min-[768px]:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="rounded-[2px] border border-rule bg-paper-card p-4"
            >
              <div className="h-2.5 w-20 animate-pulse rounded-[2px] bg-ink/10" />
              <div className="mt-3 h-7 w-14 animate-pulse rounded-[2px] bg-ink/15" />
              <div className="mt-2.5 h-2.5 w-24 animate-pulse rounded-[2px] bg-ink/10" />
            </div>
          ))}
        </div>

        <div className="rounded-[2px] border border-rule bg-paper-card p-4 min-[640px]:p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-4 w-40 animate-pulse rounded-[2px] bg-ink/15" />
              <div className="h-2.5 w-52 animate-pulse rounded-[2px] bg-ink/10" />
            </div>
            <div className="h-3 w-28 animate-pulse rounded-[2px] bg-ink/10" />
          </div>
          <div
            className="grid gap-[3px] min-[768px]:hidden"
            style={{ gridTemplateColumns: "repeat(20, minmax(0, 1fr))" }}
          >
            {Array.from({ length: 140 }).map((_, idx) => (
              <div
                key={idx}
                className="aspect-square w-full animate-pulse rounded-[2px] bg-paper-deep"
              />
            ))}
          </div>
          <div
            className="hidden gap-[3px] min-[768px]:grid"
            style={{ gridTemplateColumns: "repeat(53, minmax(0, 1fr))" }}
          >
            {Array.from({ length: 371 }).map((_, idx) => (
              <div
                key={idx}
                className="aspect-square w-full animate-pulse rounded-[2px] bg-paper-deep"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function StatsPageSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading stats page"
      className="relative mx-auto w-full max-w-[var(--maxw)] px-[var(--gutter)] pt-5 pb-[60px]"
    >
      <ContentCurves />
      <HeroBotanicalBranch className="opacity-[0.1]" />
      <CornerSprig />
      <PottedBotanical className="opacity-[0.12]" />

      <div className="relative z-[2] mt-[30px] mb-[30px] flex flex-col gap-3 min-[861px]:mt-[50px] min-[861px]:mb-10">
        <div className="h-3 w-28 animate-pulse rounded-[2px] bg-ink/12" />
        <div className="h-12 w-64 animate-pulse rounded-[2px] bg-ink/15 min-[861px]:h-16 min-[861px]:w-80" />
        <div className="h-4 w-full max-w-xl animate-pulse rounded-[2px] bg-ink/10" />
      </div>

      <div className="relative z-[2] space-y-8">
        <div className="flex items-center justify-between border-y border-rule py-3">
          <div className="h-3.5 w-64 animate-pulse rounded-[2px] bg-ink/10" />
          <div className="h-8 w-24 animate-pulse rounded-[2px] bg-ink/12" />
        </div>
        <StatsContentSkeleton />
      </div>
    </div>
  );
}
