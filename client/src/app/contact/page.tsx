import type { Metadata } from "next";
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
import { SparkleIcon } from "@/UI/Decorations/Icons";
import { ContentCurves } from "@/UI/Decorations/Orbits";
import { ContactForm } from "@/UI/Sections/ContactForm";
import { portfolioDataService } from "@/Services/PortfolioDataService";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await portfolioDataService.getBundle();
  const description =
    profile.footerSubtext ||
    "Get in touch with Jhon Ladines for freelance Agentic AI development, custom MCP servers, full-stack web apps, or open-source collaborations.";

  return buildPageMetadata({
    title: "Contact",
    ogTitle: `Contact ${profile.fullName} — Let's Talk`,
    description,
    path: "/contact",
    ogImage: "/og/contact.png",
    ogAlt: `Contact ${profile.fullName} — Agentic AI & Full Stack Developer`,
    iconUrl: "/icons/contact.png?v=2",
    iconType: "image/png",
    keywords: [
      `Contact ${profile.fullName}`,
      "Hire Agentic AI Developer",
      "Custom MCP Server Freelancer",
      "Full Stack Web Developer Inquiry",
      profile.email,
    ],
  });
}

export default async function ContactPage() {
  const { profile } = await portfolioDataService.getBundle();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Contact", path: "/contact" },
  ]);
  const pageJsonLd = buildWebPageJsonLd({
    type: "ContactPage",
    name: `Contact ${profile.fullName}`,
    description: profile.footerSubtext,
    path: "/contact",
    ogImage: "/og/contact.png",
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

      <div className="relative z-[2] mx-auto max-w-[780px]">
        <div
          className="fade-up mt-[30px] mb-8 flex flex-col gap-2.5 min-[861px]:mt-[50px]"
          style={{ ["--step" as string]: 0 }}
        >
          <span className="inline-flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
            <SparkleIcon className="h-3.5 w-3.5 text-accent" />
            <span>06 / CONTACT</span>
          </span>
          <h1 className="m-0 font-display text-[clamp(2.6rem,6vw,5rem)] leading-none font-normal tracking-[-0.025em] text-ink">
            Let&apos;s <em className="font-serif italic">talk.</em>
          </h1>
          <p className="mt-2 mb-0 max-w-2xl leading-[1.75] text-ink-soft">
            {profile.footerSubtext}
          </p>
        </div>

        <ContactForm />
      </div>
    </div>
  );
}
