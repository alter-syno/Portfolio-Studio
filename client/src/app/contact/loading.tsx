import {
  CornerSprig,
  HeroBotanicalBranch,
} from "@/UI/Decorations/BotanicalPlants";
import { ContentCurves } from "@/UI/Decorations/Orbits";

export default function ContactLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading contact page"
      className="relative mx-auto w-full max-w-[var(--maxw)] px-[var(--gutter)] pt-5 pb-[60px]"
    >
      <ContentCurves />
      <HeroBotanicalBranch className="opacity-[0.1]" />
      <CornerSprig />
      <div className="relative z-[2] mx-auto mt-[50px] max-w-[780px] space-y-6">
        <div className="space-y-3">
          <div className="h-3.5 w-28 animate-pulse rounded-[2px] bg-ink/12" />
          <div className="h-14 w-56 animate-pulse rounded-[2px] bg-ink/15" />
          <div className="h-4 w-full max-w-xl animate-pulse rounded-[2px] bg-ink/10" />
        </div>
        <div className="space-y-4 rounded-[2px] border border-rule bg-paper-card p-8">
          <div className="grid grid-cols-1 gap-4 min-[768px]:grid-cols-2">
            <div className="h-11 animate-pulse rounded-[2px] bg-ink/10" />
            <div className="h-11 animate-pulse rounded-[2px] bg-ink/10" />
          </div>
          <div className="h-11 animate-pulse rounded-[2px] bg-ink/10" />
          <div className="h-32 animate-pulse rounded-[2px] bg-ink/10" />
        </div>
      </div>
    </div>
  );
}
