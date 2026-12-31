import Link from "next/link";
import { CornerSprig, PottedBotanical } from "@/UI/Decorations/BotanicalPlants";
import { SocialIcon } from "@/UI/Decorations/Icons";
import {
  ContentCurves,
  PropsOrbits,
  SpeakingOrbits,
} from "@/UI/Decorations/Orbits";
import { Reveal } from "@/UI/Decorations/Reveal";
import { SpinningRecord } from "@/UI/Mascot/SpinningRecord";
import { VintageTV } from "@/UI/Mascot/VintageTV";
import { ContentList } from "@/UI/Sections/ContentList";
import { HomeHeroSection } from "@/UI/Sections/HomeHeroSection";
import { ProjectList } from "@/UI/Sections/ProjectList";
import { TechStackList } from "@/UI/Sections/TechStackList";
import { NewYearModal } from "@/NewYear/NewYearModal";
import { portfolioDataService } from "@/Services/PortfolioDataService";

export default async function HomePage() {
  const {
    profile,
    heroPhotos,
    socials,
    experiences,
    techStack,
    projects,
    contentItems,
  } = await portfolioDataService.getBundle();

  return (
    <div className="mx-auto w-full max-w-[var(--maxw)] px-[var(--gutter)]">
      <NewYearModal />
      <HomeHeroSection profile={profile} heroPhotos={heroPhotos} />

      <section
        className="mt-14 border-y border-rule py-[22px]"
        aria-label="Social links"
      >
        <div className="grid grid-cols-2 gap-4 min-[561px]:grid-cols-3 min-[1101px]:grid-cols-6">
          {socials.map((item) => (
            <a
              key={item.name}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-[2px] px-3 py-2.5 transition-all duration-200 hover:-translate-y-0.5 hover:bg-paper-hover hover:text-accent [&>svg]:h-[22px] [&>svg]:w-[22px] [&>svg]:shrink-0"
            >
              <SocialIcon name={item.icon} />
              <div>
                <div className="font-serif text-[1.05rem] leading-[1.2]">
                  {item.name}
                </div>
                <div className="font-mono text-[0.7rem] text-ink-muted">
                  {item.handle}
                </div>
              </div>
            </a>
          ))}
        </div>
      </section>

      <section aria-labelledby="about-heading">
        <Reveal>
          <div className="relative z-[2] mt-[90px] mb-[30px] flex flex-col gap-2.5 min-[861px]:mt-[130px] min-[861px]:mb-10">
            <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
              02 / ABOUT
            </span>
            <h2
              id="about-heading"
              className="m-0 font-display text-[clamp(2.6rem,6vw,5rem)] leading-none font-normal tracking-[-0.025em] text-ink"
            >
              <Link
                href="/about"
                className="group inline-flex w-fit items-baseline gap-3.5 transition-colors duration-300 ease-[var(--ease)] hover:text-accent"
              >
                <span>
                  About <em className="font-serif italic">me</em>
                </span>
                <span
                  className="font-mono text-[clamp(1.3rem,2.5vw,2rem)] transition-transform duration-300 ease-[var(--ease)] group-hover:translate-x-2"
                  aria-hidden="true"
                >
                  →
                </span>
              </Link>
            </h2>
          </div>

          <div className="grid grid-cols-1 items-center gap-11 min-[861px]:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] min-[861px]:gap-[60px]">
            <div>
              <p className="m-0 leading-[1.8] text-ink-soft">
                {profile.aboutShortBio}
              </p>

              <div className="mt-6 flex flex-wrap gap-x-7 gap-y-3">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-1.5 font-mono text-[0.92rem] font-medium text-ink underline decoration-1 underline-offset-[6px] transition-all duration-300 ease-[var(--ease)] hover:text-accent hover:underline-offset-[9px]"
                >
                  More about me →
                </Link>
                <a
                  href={profile.cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono text-[0.92rem] font-normal text-ink-soft underline decoration-1 underline-offset-[6px] transition-all duration-300 ease-[var(--ease)] hover:text-accent hover:underline-offset-[9px]"
                >
                  Download CV →
                </a>
              </div>

              <div className="mt-[34px] border-t border-rule">
                {experiences.map((exp) => (
                  <div
                    key={exp.company}
                    className="flex items-baseline justify-between gap-4 border-b border-rule py-4"
                  >
                    <span className="font-serif text-[1.15rem] text-ink">
                      {exp.role}
                    </span>
                    <span className="text-right font-mono text-[0.78rem] text-ink-muted">
                      {exp.company} · {exp.period}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="props-stage relative mt-6 flex min-h-0 flex-row items-center justify-between gap-4 py-3 min-[861px]:mt-0 min-[861px]:min-h-[410px] min-[861px]:gap-6 min-[861px]:px-2.5 min-[861px]:py-5">
              <PropsOrbits />
              <SpinningRecord />
              <VintageTV />
            </div>
          </div>
        </Reveal>
      </section>

      <section className="relative" aria-labelledby="tech-stack-heading">
        <SpeakingOrbits />
        <CornerSprig className="text-ink opacity-[0.09] [animation-delay:-3.2s] min-[861px]:-top-3 min-[861px]:-right-6 min-[861px]:w-[clamp(140px,16vw,220px)] min-[861px]:opacity-[0.11]" />
        <Reveal>
          <div className="relative z-[2] mt-[90px] mb-[30px] flex flex-col gap-2.5 min-[861px]:mt-[130px] min-[861px]:mb-10">
            <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
              03 / TECH STACK
            </span>
            <h2
              id="tech-stack-heading"
              className="m-0 font-display text-[clamp(2.6rem,6vw,5rem)] leading-none font-normal tracking-[-0.025em] text-ink"
            >
              <Link
                href="/tech-stack"
                className="group inline-flex w-fit items-baseline gap-3.5 transition-colors duration-300 ease-[var(--ease)] hover:text-accent"
              >
                <span>
                  Tech <em className="font-serif italic">stack</em>
                </span>
                <span
                  className="font-mono text-[clamp(1.3rem,2.5vw,2rem)] transition-transform duration-300 ease-[var(--ease)] group-hover:translate-x-2"
                  aria-hidden="true"
                >
                  →
                </span>
              </Link>
            </h2>
          </div>

          <TechStackList groups={techStack} />
        </Reveal>
      </section>

      <section className="relative" aria-labelledby="projects-heading">
        <PottedBotanical />
        <Reveal>
          <div className="relative z-[2] mt-[90px] mb-[30px] flex flex-col gap-2.5 min-[861px]:mt-[130px] min-[861px]:mb-10">
            <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
              04 / PROJECTS
            </span>
            <h2
              id="projects-heading"
              className="m-0 font-display text-[clamp(2.6rem,6vw,5rem)] leading-none font-normal tracking-[-0.025em] text-ink"
            >
              <Link
                href="/projects"
                className="group inline-flex w-fit items-baseline gap-3.5 transition-colors duration-300 ease-[var(--ease)] hover:text-accent"
              >
                <span>
                  Side <em className="font-serif italic">projects</em>
                </span>
                <span
                  className="font-mono text-[clamp(1.3rem,2.5vw,2rem)] transition-transform duration-300 ease-[var(--ease)] group-hover:translate-x-2"
                  aria-hidden="true"
                >
                  →
                </span>
              </Link>
            </h2>
          </div>

          <ProjectList projects={projects} githubUrl={profile.githubUrl} />
        </Reveal>
      </section>

      <section className="relative" aria-labelledby="content-heading">
        <ContentCurves />
        <Reveal>
          <div className="relative z-[2] mt-[90px] mb-[30px] flex flex-col gap-2.5 min-[861px]:mt-[130px] min-[861px]:mb-10">
            <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
              05 / CONTENT
            </span>
            <h2
              id="content-heading"
              className="m-0 font-display text-[clamp(2.6rem,6vw,5rem)] leading-none font-normal tracking-[-0.025em] text-ink"
            >
              <Link
                href="/content"
                className="group inline-flex w-fit items-baseline gap-3.5 transition-colors duration-300 ease-[var(--ease)] hover:text-accent"
              >
                <span>
                  Writing &amp; <em className="font-serif italic">content</em>
                </span>
                <span
                  className="font-mono text-[clamp(1.3rem,2.5vw,2rem)] transition-transform duration-300 ease-[var(--ease)] group-hover:translate-x-2"
                  aria-hidden="true"
                >
                  →
                </span>
              </Link>
            </h2>
          </div>

          <ContentList limit={6} items={contentItems} />
        </Reveal>
      </section>
    </div>
  );
}
