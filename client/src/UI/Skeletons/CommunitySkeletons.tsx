import {
  CornerSprig,
  HeroBotanicalBranch,
  PottedBotanical,
} from "@/UI/Decorations/BotanicalPlants";
import { ContentCurves } from "@/UI/Decorations/Orbits";

export function ServicesPageSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading services page"
      className="relative mx-auto w-full max-w-[var(--maxw)] px-[var(--gutter)] pt-5 pb-[60px]"
    >
      <ContentCurves />
      <HeroBotanicalBranch className="opacity-[0.1]" />
      <CornerSprig />
      <PottedBotanical className="opacity-[0.12]" />

      <div className="relative z-[2] mt-[30px] mb-10 flex flex-col gap-3 min-[861px]:mt-[50px]">
        <div className="h-3 w-28 animate-pulse rounded-[2px] bg-ink/12" />
        <div className="h-12 w-64 animate-pulse rounded-[2px] bg-ink/15 min-[861px]:h-16 min-[861px]:w-80" />
        <div className="h-4 w-full max-w-2xl animate-pulse rounded-[2px] bg-ink/10" />
      </div>

      <div className="relative z-[2] mb-8 h-12 w-full animate-pulse rounded-[2px] border border-rule bg-paper-card" />

      <div className="relative z-[2] grid grid-cols-1 gap-6 min-[861px]:grid-cols-2">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="space-y-4 rounded-[2px] border border-rule bg-paper-card p-6"
          >
            <div className="flex items-center justify-between">
              <div className="h-5 w-10 animate-pulse rounded-[2px] bg-ink/15" />
              <div className="h-3 w-24 animate-pulse rounded-[2px] bg-ink/10" />
            </div>
            <div className="h-6 w-3/4 animate-pulse rounded-[2px] bg-ink/15" />
            <div className="space-y-2">
              <div className="h-3.5 w-full animate-pulse rounded-[2px] bg-ink/10" />
              <div className="h-3.5 w-5/6 animate-pulse rounded-[2px] bg-ink/10" />
            </div>
            <div className="space-y-2 border-t border-rule pt-4">
              {Array.from({ length: 3 }).map((__, bIdx) => (
                <div
                  key={bIdx}
                  className="h-3 w-4/5 animate-pulse rounded-[2px] bg-ink/10"
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function GuestbookFeedSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading guestbook notes"
      className="space-y-5"
    >
      <div className="grid grid-cols-1 gap-4 min-[768px]:grid-cols-2">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="space-y-3 rounded-[2px] border border-rule bg-paper-card p-5"
          >
            <div className="space-y-2">
              <div className="h-3.5 w-full animate-pulse rounded-[2px] bg-ink/10" />
              <div className="h-3.5 w-4/5 animate-pulse rounded-[2px] bg-ink/10" />
            </div>
            <div className="flex items-center justify-between border-t border-rule pt-3">
              <div className="flex items-center gap-2">
                <div className="h-6 w-6 animate-pulse rounded-full bg-ink/15" />
                <div className="h-3.5 w-28 animate-pulse rounded-[2px] bg-ink/15" />
              </div>
              <div className="h-3.5 w-16 animate-pulse rounded-[2px] bg-ink/10" />
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between border-t border-rule pt-4">
        <div className="h-8 w-16 animate-pulse rounded-[2px] bg-ink/10" />
        <div className="flex items-center gap-1.5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-8 w-8 animate-pulse rounded-[2px] bg-ink/10"
            />
          ))}
        </div>
        <div className="h-8 w-16 animate-pulse rounded-[2px] bg-ink/10" />
      </div>
    </div>
  );
}

export function GuestbookPageSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading guestbook page"
      className="relative mx-auto w-full max-w-[var(--maxw)] px-[var(--gutter)] pt-5 pb-[60px]"
    >
      <ContentCurves />
      <HeroBotanicalBranch className="opacity-[0.1]" />
      <CornerSprig />
      <PottedBotanical className="opacity-[0.12]" />

      <div className="relative z-[2] mt-[30px] mb-10 flex flex-col gap-3 min-[861px]:mt-[50px]">
        <div className="h-3 w-28 animate-pulse rounded-[2px] bg-ink/12" />
        <div className="h-12 w-60 animate-pulse rounded-[2px] bg-ink/15 min-[861px]:h-16 min-[861px]:w-72" />
        <div className="h-4 w-full max-w-xl animate-pulse rounded-[2px] bg-ink/10" />
      </div>

      <div className="relative z-[2] mx-auto max-w-[1040px] space-y-6">
        <div className="h-11 w-full animate-pulse rounded-[2px] border border-rule bg-paper-card" />
        <GuestbookFeedSkeleton />
      </div>

      <div
        aria-hidden="true"
        className="fixed right-4 bottom-4 z-[39] h-14 w-14 animate-pulse rounded-full border border-rule bg-ink/20 sm:right-6 sm:bottom-6"
      />
    </div>
  );
}
