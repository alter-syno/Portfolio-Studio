import {
  CornerSprig,
  HeroBotanicalBranch,
  PottedBotanical,
} from "@/UI/Decorations/BotanicalPlants";
import { SparkleIcon } from "@/UI/Decorations/Icons";
import {
  ContentCurves,
  HeroOrbits,
  SpeakingOrbits,
} from "@/UI/Decorations/Orbits";

export function AdminTableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading records"
      className="rounded-[2px] border border-rule bg-paper-card/95"
    >
      <div className="divide-y divide-rule">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="grid grid-cols-[36px_1fr_auto] items-center gap-3 px-4 py-2.5"
          >
            <div className="h-5 w-6 animate-pulse rounded-[2px] bg-accent/25" />
            <div className="space-y-1.5">
              <div className="h-4 w-2/3 animate-pulse rounded-[2px] bg-ink/15" />
              <div className="h-3 w-1/2 animate-pulse rounded-[2px] bg-ink/10" />
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-7 w-14 animate-pulse rounded-[2px] bg-ink/12" />
              <div className="h-7 w-16 animate-pulse rounded-[2px] bg-ink/12" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminDashboardSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading admin studio"
      className="relative min-h-screen w-full"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <SpeakingOrbits />
        <ContentCurves />
        <HeroBotanicalBranch className="top-16 left-2 opacity-[0.1]" />
        <CornerSprig className="top-16 right-4 opacity-[0.11]" />
        <PottedBotanical className="right-6 bottom-2 opacity-[0.1]" />
      </div>

      <div className="relative z-10 border-b border-rule bg-paper-header py-3">
        <div className="mx-auto grid w-full max-w-[var(--maxw)] grid-cols-[auto_1fr_auto] items-center gap-4 px-[var(--gutter)]">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center text-accent">
              <SparkleIcon />
            </span>
            <div className="hidden h-5 w-16 animate-pulse rounded-[2px] bg-ink/15 min-[640px]:block" />
          </div>
          <div className="flex items-center justify-center gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-4 w-14 animate-pulse rounded-[2px] bg-ink/12"
              />
            ))}
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden h-4 w-16 animate-pulse rounded-[2px] bg-ink/12 min-[960px]:block" />
            <div className="h-5 w-20 animate-pulse rounded-[2px] bg-ink/15" />
          </div>
        </div>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1040px] space-y-5 px-[var(--gutter)] py-7">
        <div className="flex gap-6 border-b border-rule pb-2.5">
          <div className="h-4 w-16 animate-pulse rounded-[2px] bg-ink/15" />
          <div className="h-4 w-24 animate-pulse rounded-[2px] bg-ink/10" />
          <div className="h-4 w-24 animate-pulse rounded-[2px] bg-ink/10" />
        </div>

        <div className="flex items-center justify-between rounded-[2px] border border-rule bg-paper-card/95 px-4 py-3">
          <div className="space-y-1.5">
            <div className="h-5 w-32 animate-pulse rounded-[2px] bg-ink/15" />
            <div className="h-3 w-24 animate-pulse rounded-[2px] bg-ink/10" />
          </div>
          <div className="flex gap-2">
            <div className="h-8 w-20 animate-pulse rounded-[2px] bg-ink/12" />
            <div className="h-8 w-24 animate-pulse rounded-[2px] bg-ink/18" />
          </div>
        </div>

        <AdminTableSkeleton rows={6} />
      </div>
    </div>
  );
}

export function AdminLoginSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading admin sign in"
      className="relative flex min-h-screen w-full flex-col"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <HeroOrbits />
        <HeroBotanicalBranch className="top-14 left-3 opacity-[0.12]" />
        <CornerSprig className="top-14 right-4 opacity-[0.14]" />
        <PottedBotanical className="right-6 bottom-2 opacity-[0.12]" />
      </div>

      <div className="relative z-10 border-b border-rule bg-paper-header px-5 py-3">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center text-accent">
              <SparkleIcon />
            </span>
            <div className="h-5 w-28 animate-pulse rounded-[2px] bg-ink/15" />
          </div>
          <div className="h-4 w-28 animate-pulse rounded-[2px] bg-ink/12" />
        </div>
      </div>

      <div className="relative z-10 flex flex-1 items-center justify-center px-4 py-8">
        <div className="relative w-full max-w-md space-y-5 rounded-[2px] border border-ink bg-paper-card p-8 shadow-[8px_10px_0_var(--ink)]">
          <SparkleIcon className="hero-sparkle pointer-events-none absolute -top-4 -right-4 h-7 w-7 text-accent" />
          <div className="space-y-2 border-b border-rule pb-5">
            <div className="h-3 w-36 animate-pulse rounded-[2px] bg-ink/12" />
            <div className="h-9 w-48 animate-pulse rounded-[2px] bg-ink/18" />
            <div className="h-3.5 w-64 animate-pulse rounded-[2px] bg-ink/10" />
          </div>
          <div className="space-y-4">
            <div className="h-10 w-full animate-pulse rounded-[2px] bg-ink/10" />
            <div className="h-10 w-full animate-pulse rounded-[2px] bg-ink/10" />
            <div className="h-10 w-full animate-pulse rounded-[2px] bg-ink/20" />
          </div>
          <div className="h-10 w-full animate-pulse rounded-[2px] bg-ink/12" />
        </div>
      </div>
    </div>
  );
}

export function AdminCardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading admin accounts"
      className="grid grid-cols-1 gap-3 min-[768px]:grid-cols-2"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-3 rounded-[2px] border border-rule bg-paper-card/95 p-4"
        >
          <div className="h-11 w-11 shrink-0 animate-pulse rounded-full bg-ink/15" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-36 animate-pulse rounded-[2px] bg-ink/15" />
            <div className="h-3 w-48 animate-pulse rounded-[2px] bg-ink/10" />
            <div className="h-4 w-24 animate-pulse rounded-[2px] bg-ink/12" />
          </div>
        </div>
      ))}
    </div>
  );
}
