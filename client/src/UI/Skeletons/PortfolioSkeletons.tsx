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

export function HomePageSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading portfolio home"
      className="relative mx-auto w-full max-w-[var(--maxw)] px-[var(--gutter)]"
    >
      <section className="relative mt-2.5 min-h-0 pb-10 min-[861px]:min-h-[760px]">
        <HeroBotanicalBranch />
        <SparkleIcon className="hero-sparkle pointer-events-none absolute top-[30px] right-[34%] h-[26px] w-[26px] text-accent min-[861px]:top-[34px] min-[861px]:right-auto min-[861px]:left-[60%] min-[861px]:h-[34px] min-[861px]:w-[34px]" />
        <div className="max-w-[640px] pt-10 min-[861px]:pt-[70px]">
          <div className="h-20 w-56 animate-pulse rounded-[2px] bg-ink/15 min-[861px]:h-28 min-[861px]:w-80" />
          <div className="mt-3 h-20 w-72 animate-pulse rounded-[2px] bg-ink/15 min-[861px]:h-28 min-[861px]:w-96" />
          <div className="mt-7 h-5 w-72 animate-pulse rounded-[2px] bg-ink/12" />
          <div className="my-[26px] h-[1.5px] w-16 bg-ink/20" />
          <div className="space-y-2.5">
            <div className="h-4 w-full max-w-[32rem] animate-pulse rounded-[2px] bg-ink/10" />
            <div className="h-4 w-11/12 max-w-[30rem] animate-pulse rounded-[2px] bg-ink/10" />
            <div className="h-4 w-3/4 max-w-[24rem] animate-pulse rounded-[2px] bg-ink/10" />
          </div>
          <div className="mt-8 h-20 w-64 animate-pulse rounded-[2px] border-l-[1.5px] border-ink/25 bg-ink/8" />
        </div>

        <div className="relative mt-14 h-[420px] w-full min-[861px]:absolute min-[861px]:top-0 min-[861px]:right-0 min-[861px]:mt-0 min-[861px]:h-full min-[861px]:w-[52%]">
          <HeroOrbits />
          <div className="absolute top-[4%] left-[24%] h-[60%] w-[39%] animate-pulse rounded-[2px] bg-paper-deep" />
          <div className="absolute top-[2%] right-0 h-[36%] w-[33%] animate-pulse rounded-[2px] bg-paper-deep" />
          <div className="absolute top-[43%] right-[3%] h-[45%] w-[36%] animate-pulse rounded-[2px] bg-paper-deep" />
          <div className="absolute bottom-[4%] left-[8%] h-[34%] w-[35%] animate-pulse rounded-[2px] bg-paper-deep" />
        </div>
      </section>

      <section className="mt-14 border-y border-rule py-[22px]">
        <div className="grid grid-cols-2 gap-4 min-[561px]:grid-cols-3 min-[1101px]:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 px-3 py-2.5">
              <div className="h-6 w-6 animate-pulse rounded-full bg-ink/15" />
              <div className="space-y-1.5">
                <div className="h-4 w-16 animate-pulse rounded-[2px] bg-ink/15" />
                <div className="h-3 w-20 animate-pulse rounded-[2px] bg-ink/10" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function AboutPageSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading about page"
      className="relative mx-auto w-full max-w-[var(--maxw)] px-[var(--gutter)] pt-5 pb-[60px]"
    >
      <CornerSprig />
      <PottedBotanical />
      <div className="mt-[50px] mb-10 space-y-3">
        <div className="h-3.5 w-24 animate-pulse rounded-[2px] bg-ink/12" />
        <div className="h-14 w-64 animate-pulse rounded-[2px] bg-ink/15" />
      </div>

      <section className="mt-[100px] grid grid-cols-1 gap-7 rounded-[2px] border border-rule bg-paper-deep p-6 min-[861px]:grid-cols-[320px_1fr] min-[861px]:gap-14 min-[861px]:p-11">
        <div className="mx-auto -mt-[110px] h-[420px] w-full max-w-[320px] animate-pulse rounded-[2px] bg-ink/12" />
        <div className="space-y-4">
          <div className="h-4 w-full animate-pulse rounded-[2px] bg-ink/12" />
          <div className="h-4 w-11/12 animate-pulse rounded-[2px] bg-ink/12" />
          <div className="h-4 w-full animate-pulse rounded-[2px] bg-ink/10" />
          <div className="h-4 w-4/5 animate-pulse rounded-[2px] bg-ink/10" />
        </div>
      </section>

      <div className="mt-24 space-y-4">
        {Array.from({ length: 2 }).map((_, i) => (
          <div
            key={i}
            className="grid grid-cols-1 gap-4 rounded-[2px] border border-rule bg-paper-card p-6 min-[861px]:grid-cols-[170px_1fr_140px]"
          >
            <div className="h-4 w-28 animate-pulse rounded-[2px] bg-ink/12" />
            <div className="space-y-2">
              <div className="h-5 w-52 animate-pulse rounded-[2px] bg-ink/15" />
              <div className="h-4 w-full animate-pulse rounded-[2px] bg-ink/10" />
            </div>
            <div className="h-4 w-28 animate-pulse rounded-[2px] bg-ink/12" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ListPageSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading list page"
      className="relative mx-auto w-full max-w-[var(--maxw)] px-[var(--gutter)] pt-5 pb-[60px]"
    >
      <SpeakingOrbits />
      <ContentCurves />
      <CornerSprig />
      <div className="mt-[50px] mb-10 space-y-3">
        <div className="h-3.5 w-32 animate-pulse rounded-[2px] bg-ink/12" />
        <div className="h-14 w-72 animate-pulse rounded-[2px] bg-ink/15" />
      </div>

      <div className="mb-5 flex gap-6">
        <div className="h-5 w-16 animate-pulse rounded-[2px] bg-ink/15" />
        <div className="h-5 w-24 animate-pulse rounded-[2px] bg-ink/12" />
        <div className="h-5 w-20 animate-pulse rounded-[2px] bg-ink/12" />
      </div>

      <div className="divide-y divide-rule border-y border-rule">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="grid grid-cols-1 gap-4 py-6 min-[861px]:grid-cols-[140px_1fr_130px_28px] min-[861px]:items-center"
          >
            <div className="space-y-2">
              <div className="h-6 w-10 animate-pulse rounded-[2px] bg-ink/15" />
              <div className="h-3 w-20 animate-pulse rounded-[2px] bg-ink/10" />
            </div>
            <div className="space-y-2">
              <div className="h-6 w-3/4 animate-pulse rounded-[2px] bg-ink/15" />
              <div className="h-4 w-5/6 animate-pulse rounded-[2px] bg-ink/10" />
            </div>
            <div className="h-4 w-20 animate-pulse rounded-[2px] bg-ink/12 min-[861px]:justify-self-end" />
            <div className="hidden h-5 w-5 animate-pulse rounded-[2px] bg-ink/12 min-[861px]:block" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProjectsPageSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading projects"
      className="relative mx-auto w-full max-w-[var(--maxw)] px-[var(--gutter)] pt-5 pb-[60px]"
    >
      <PottedBotanical />
      <div className="mt-[50px] mb-10 space-y-3">
        <div className="h-3.5 w-28 animate-pulse rounded-[2px] bg-ink/12" />
        <div className="h-14 w-64 animate-pulse rounded-[2px] bg-ink/15" />
      </div>

      <div className="grid grid-cols-1 gap-6 min-[861px]:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col justify-between gap-5 rounded-[2px] border border-rule bg-paper-card p-7"
          >
            <div className="space-y-3">
              <div className="h-3.5 w-20 animate-pulse rounded-[2px] bg-ink/12" />
              <div className="h-6 w-2/3 animate-pulse rounded-[2px] bg-ink/15" />
              <div className="h-4 w-full animate-pulse rounded-[2px] bg-ink/10" />
            </div>
            <div className="h-3.5 w-40 animate-pulse rounded-[2px] bg-ink/12" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ArticleDetailSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading article"
      className="relative mx-auto w-full max-w-[var(--maxw)] px-[var(--gutter)] pt-5 pb-[60px]"
    >
      <CornerSprig />
      <div className="mx-auto mt-7 max-w-[780px] space-y-8">
        <div className="flex justify-between border-b border-rule pb-4">
          <div className="h-4 w-28 animate-pulse rounded-[2px] bg-ink/12" />
          <div className="h-4 w-32 animate-pulse rounded-[2px] bg-ink/12" />
        </div>
        <div className="space-y-4 border-b border-rule pb-8">
          <div className="h-12 w-full animate-pulse rounded-[2px] bg-ink/15" />
          <div className="h-12 w-3/4 animate-pulse rounded-[2px] bg-ink/15" />
          <div className="h-5 w-11/12 animate-pulse rounded-[2px] bg-ink/10" />
          <div className="flex gap-2">
            <div className="h-7 w-20 animate-pulse rounded-[2px] bg-ink/12" />
            <div className="h-7 w-24 animate-pulse rounded-[2px] bg-ink/12" />
          </div>
        </div>
        <div className="space-y-4">
          <div className="h-7 w-64 animate-pulse rounded-[2px] bg-ink/15" />
          <div className="h-4 w-full animate-pulse rounded-[2px] bg-ink/10" />
          <div className="h-4 w-full animate-pulse rounded-[2px] bg-ink/10" />
          <div className="h-4 w-4/5 animate-pulse rounded-[2px] bg-ink/10" />
        </div>
      </div>
    </div>
  );
}

export function NextUpPageSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading learning track"
      className="relative mx-auto w-full max-w-[var(--maxw)] px-[var(--gutter)] pt-5 pb-[60px]"
    >
      <CornerSprig />
      <div className="mt-[50px] mb-10 space-y-3">
        <div className="h-3.5 w-40 animate-pulse rounded-[2px] bg-ink/12" />
        <div className="h-14 w-64 animate-pulse rounded-[2px] bg-ink/15" />
      </div>
      <div className="h-48 w-full animate-pulse rounded-[2px] border border-rule bg-paper-deep" />
      <div className="mt-12 grid grid-cols-1 gap-6 min-[861px]:grid-cols-2">
        <div className="h-96 animate-pulse rounded-[2px] border border-rule bg-paper-card" />
        <div className="h-96 animate-pulse rounded-[2px] border border-rule bg-paper-card" />
      </div>
    </div>
  );
}
