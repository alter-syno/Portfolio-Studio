import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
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
import { Reveal } from "@/UI/Decorations/Reveal";
import { portfolioDataService } from "@/Services/PortfolioDataService";

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Scope & Spec",
    detail:
      "We clarify goals, constraints, data sources, and deliverables in a short written spec before writing code.",
  },
  {
    step: "02",
    title: "Iterative Build",
    detail:
      "Clean, tested commits with live previews so you can verify progress early instead of waiting for a big reveal.",
  },
  {
    step: "03",
    title: "Deploy & Handoff",
    detail:
      "Production deployment, environment documentation, and clean handoff so your team owns the system confidently.",
  },
] as const;

export async function generateMetadata(): Promise<Metadata> {
  const { profile, services } = await portfolioDataService.getBundle();
  const titles = services.map((s) => s.title);
  const description = `Hire ${profile.fullName} for ${titles.slice(0, 3).join(", ") || "Custom MCP Servers, Agentic AI Workflows, and Full-Stack Web Apps"}.`;

  return buildPageMetadata({
    title: "Services — Work With Me",
    ogTitle: `Services & Consulting — ${profile.fullName}`,
    description,
    path: "/services",
    ogImage: "/og/services.png",
    ogAlt: `Services — Custom MCP Servers, AI Workflows & Full-Stack Apps by ${profile.fullName}`,
    iconUrl: "/icons/services.svg?v=1",
    iconType: "image/svg+xml",
    keywords: [
      ...titles,
      "Hire Agentic AI Developer",
      "Custom MCP Server Development",
      "Freelance Full Stack Engineer",
      "AI Workflow Automation Consultant",
    ],
  });
}

export default async function ServicesPage() {
  const { profile, services } = await portfolioDataService.getBundle();
  const visibleServices = services.filter((s) => s.active !== false);

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Services", path: "/services" },
  ]);
  const pageJsonLd = buildWebPageJsonLd({
    type: "CollectionPage",
    name: `Services — ${profile.fullName}`,
    description:
      "Custom MCP servers, agentic AI workflow automations, full-stack web applications, and architecture advisory.",
    path: "/services",
    ogImage: "/og/services.png",
    items: visibleServices.map((s) => ({
      name: s.title,
      url: `/contact?subject=${encodeURIComponent(s.ctaSubject)}`,
    })),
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

      <div className="relative z-[2] mt-[30px] mb-8 flex flex-col gap-2.5 min-[861px]:mt-[50px] min-[861px]:mb-10">
        <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
          08 / SERVICES
        </span>
        <h1 className="m-0 font-display text-[clamp(2.6rem,6vw,5rem)] leading-none font-normal tracking-[-0.025em] text-ink">
          Work with <em className="font-serif italic">me</em>
        </h1>
        <p className="mt-2 mb-0 max-w-2xl leading-[1.75] text-ink-soft">
          Practical engineering for teams and founders who want reliable AI
          tooling, custom MCP servers, or full-stack web apps shipped cleanly.
        </p>
      </div>

      <div className="relative z-[2] mb-8 flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-rule bg-paper-card px-5 py-3.5">
        <div className="flex items-center gap-2.5 font-mono text-[0.78rem] text-ink">
          <span
            className="next-up-dot inline-block h-2 w-2 rounded-full bg-forest"
            aria-hidden="true"
          />
          <span>
            Currently open for freelance projects &amp; advisory (Remote)
          </span>
        </div>
        <Link
          href="/contact?subject=Project%20Inquiry"
          className="font-mono text-[0.78rem] font-medium text-ink underline decoration-1 underline-offset-[5px] hover:text-accent"
        >
          Start a conversation →
        </Link>
      </div>

      <div className="relative z-[2] grid grid-cols-1 gap-6 min-[861px]:grid-cols-2">
        {visibleServices.map((service) => (
          <article
            key={service.id}
            className={`flex flex-col justify-between gap-5 rounded-[2px] border border-rule border-t-[3px] border-t-[var(--tone,var(--ink))] bg-paper-card p-[clamp(22px,3vw,32px)] transition-all duration-300 ease-[var(--ease)] hover:-translate-y-1 hover:bg-paper hover:shadow-[6px_8px_0_var(--ink)] tone-${service.tone}`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-[1.45rem] leading-none text-[var(--tone,var(--accent))]">
                  {service.number}
                </span>
                <span className="rounded-[2px] border border-rule bg-paper px-2.5 py-0.5 font-mono text-[0.68rem] uppercase tracking-[0.06em] text-ink-muted">
                  {service.turnaround}
                </span>
              </div>

              <div>
                <h2 className="m-0 font-serif text-[1.45rem] leading-[1.2] font-normal text-ink">
                  {service.title}
                </h2>
                <p className="mt-1.5 mb-0 font-serif text-[0.98rem] italic text-ink-soft">
                  {service.tagline}
                </p>
              </div>

              <p className="m-0 text-[0.88rem] leading-[1.7] text-ink-soft">
                {service.description}
              </p>

              <div className="border-t border-rule pt-3.5">
                <span className="mb-2 block font-mono text-[0.66rem] uppercase tracking-[0.09em] text-ink-muted">
                  WHAT&apos;S INCLUDED
                </span>
                <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-[0.84rem] text-ink-soft">
                  {service.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-[var(--tone,var(--forest))]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-4">
              <span className="font-mono text-[0.72rem] text-ink-muted">
                Best for:{" "}
                <strong className="text-ink">{service.idealFor}</strong>
              </span>
              <Link
                href={`/contact?subject=${encodeURIComponent(service.ctaSubject)}`}
                className="inline-flex items-center gap-1.5 rounded-[2px] border border-ink bg-ink px-3.5 py-1.5 font-mono text-[0.76rem] text-paper transition-opacity hover:opacity-90"
              >
                <span>Inquire</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>

      <Reveal>
        <section className="relative z-[2] mt-[80px] border-t border-rule pt-10">
          <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
            HOW WE WORK
          </span>
          <h2 className="mt-1.5 mb-7 font-display text-[clamp(2rem,4.5vw,3.4rem)] leading-none font-normal text-ink">
            Simple, clear <em className="font-serif italic">process</em>
          </h2>

          <div className="grid grid-cols-1 gap-5 min-[861px]:grid-cols-3">
            {PROCESS_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-[2px] border border-rule bg-paper-card p-5"
              >
                <span className="font-display text-[1.4rem] leading-none text-accent">
                  {item.step}
                </span>
                <h3 className="mt-2 mb-1.5 font-serif text-[1.18rem] font-normal text-ink">
                  {item.title}
                </h3>
                <p className="m-0 text-[0.86rem] leading-[1.65] text-ink-soft">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </section>
      </Reveal>
    </div>
  );
}
