import Link from "next/link";
import { HeroBotanicalBranch } from "@/UI/Decorations/BotanicalPlants";
import { SparkleIcon } from "@/UI/Decorations/Icons";
import { HeroOrbits } from "@/UI/Decorations/Orbits";
import { ParallaxImage } from "@/UI/Decorations/ParallaxImage";
import { ClaudeCode } from "@/UI/Mascot/ClaudeCode";
import type { HeroPhoto } from "@/Types/Portfolio";
import type { SITE_PROFILE } from "@/Data";

const COLLAGE_SLOT_CLASSES: Record<string, string> = {
  shrine:
    "top-0 left-[18%] z-[2] h-[66%] w-[54%] min-[861px]:top-[4%] min-[861px]:left-[24%] min-[861px]:h-[60%] min-[861px]:w-[39%]",
  friends:
    "top-[5%] right-0 z-[3] h-[26%] w-[38%] min-[861px]:top-[2%] min-[861px]:h-[36%] min-[861px]:w-[33%]",
  market:
    "top-[52%] right-0 z-[4] h-[36%] w-[48%] min-[861px]:top-[43%] min-[861px]:right-[3%] min-[861px]:h-[45%] min-[861px]:w-[36%]",
  hiking:
    "top-[62%] left-0 z-[3] h-[34%] w-[50%] min-[861px]:top-auto min-[861px]:bottom-[4%] min-[861px]:left-[8%] min-[861px]:w-[35%]",
};

export function HomeHeroSection({
  profile,
  heroPhotos,
}: {
  profile: typeof SITE_PROFILE;
  heroPhotos: HeroPhoto[];
}) {
  return (
    <section
      className="relative mt-2.5 min-h-0 pb-2.5 min-[861px]:min-h-[780px] min-[861px]:pb-10"
      aria-label="Introduction"
    >
      <ClaudeCode />
      <HeroBotanicalBranch />

      <div className="relative z-[4] max-w-none pt-10 min-[861px]:max-w-[640px] min-[861px]:pt-[70px]">
        <SparkleIcon className="hero-sparkle pointer-events-none absolute top-[30px] right-[34%] h-[26px] w-[26px] text-accent min-[861px]:top-[34px] min-[861px]:right-auto min-[861px]:left-[60%] min-[861px]:h-[34px] min-[861px]:w-[34px]" />

        <h1
          className="fade-up m-0 -ml-[0.04em] w-max max-w-full font-display text-[clamp(3.6rem,17vw,6rem)] leading-[0.86] font-normal tracking-[-0.045em] text-ink min-[861px]:text-[clamp(3.6rem,9.6vw,9.6rem)]"
          style={{ ["--step" as string]: 0 }}
        >
          <span className="block">{profile.firstName}</span>
          <span className="block">{profile.lastName}</span>
        </h1>

        <p
          className="fade-up mt-7 mb-0 font-mono text-[1.05rem] text-ink"
          style={{ ["--step" as string]: 1 }}
        >
          {profile.role}
        </p>

        <div
          className="fade-up my-[26px] h-[1.5px] w-16 bg-ink"
          style={{ ["--step" as string]: 2 }}
          aria-hidden="true"
        />

        <p
          className="fade-up m-0 max-w-[32rem] text-[15px] leading-[1.75] text-ink-soft"
          style={{ ["--step" as string]: 2 }}
        >
          {profile.heroBio}
        </p>

        <div
          className="fade-up mt-[26px] flex flex-wrap gap-x-7 gap-y-2.5"
          style={{ ["--step" as string]: 3 }}
        >
          <Link
            href="/content"
            className="inline-flex items-center gap-1.5 font-mono text-[0.92rem] font-medium text-ink underline decoration-1 underline-offset-[6px] transition-all duration-300 ease-[var(--ease)] hover:text-accent hover:underline-offset-[9px]"
          >
            Read the writing →
          </Link>
          <Link
            href="/about"
            className="inline-flex items-center gap-1.5 font-mono text-[0.92rem] font-normal text-ink-soft underline decoration-1 underline-offset-[6px] transition-all duration-300 ease-[var(--ease)] hover:text-accent hover:underline-offset-[9px]"
          >
            More about me →
          </Link>
        </div>

        <Link
          href={profile.nextUp.url}
          className="fade-up mt-[34px] inline-grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-0.5 border-l-[1.5px] border-ink py-2.5 pr-[18px] pl-4 transition-all duration-300 ease-[var(--ease)] hover:bg-accent-tint hover:pl-[22px]"
          style={{ ["--step" as string]: 4 }}
        >
          <span
            className="next-up-dot h-2 w-2 rounded-full bg-accent"
            aria-hidden="true"
          />
          <span className="text-[0.68rem] uppercase tracking-[0.1em] text-ink-muted">
            {profile.nextUp.label}
          </span>
          <span className="col-start-2 font-serif text-[1.2rem] leading-[1.2] text-ink">
            {profile.nextUp.event}
          </span>
          <span className="col-start-2 text-[0.78rem] text-ink-soft">
            {profile.nextUp.meta} →
          </span>
        </Link>
      </div>

      <div className="pointer-events-none relative z-[2] mt-14 h-[clamp(420px,120vw,620px)] w-full min-[861px]:absolute min-[861px]:top-0 min-[861px]:right-0 min-[861px]:mt-0 min-[861px]:h-full min-[861px]:w-[52%] min-[1081px]:w-[58%]">
        <HeroOrbits />
        {heroPhotos.map((photo, idx) => (
          <div
            key={photo.id}
            className={`photo grain group pointer-events-auto absolute overflow-hidden bg-paper-deep shadow-[0_22px_40px_-18px_rgba(22,21,19,0.45),0_6px_14px_-8px_rgba(22,21,19,0.25)] ${COLLAGE_SLOT_CLASSES[photo.slot] ?? ""}`}
          >
            <ParallaxImage
              src={photo.src}
              alt={photo.alt}
              fetchPriority={idx < 2 ? "high" : "auto"}
              loading="eager"
              delayMs={idx * 90}
              className={`h-full w-full object-cover transition-transform duration-[1200ms] ease-[var(--ease)] group-hover:scale-[1.03] ${
                photo.slot === "market" ? "object-[center_20%]" : ""
              }`}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
