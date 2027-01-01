import type { Metadata } from "next";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
} from "@/Config/SeoHelpers";
import { CornerSprig } from "@/UI/Decorations/BotanicalPlants";
import { SpeakingOrbits } from "@/UI/Decorations/Orbits";
import { TechStackList } from "@/UI/Sections/TechStackList";
import { portfolioDataService } from "@/Services/PortfolioDataService";

export async function generateMetadata(): Promise<Metadata> {
  const { techStack, profile } = await portfolioDataService.getBundle();
  const topTools = techStack.flatMap((g) => g.items).slice(0, 12);
  const description = `Languages, frameworks, databases, cloud platforms, and AI tools used by ${profile.fullName}: ${topTools.slice(0, 6).join(", ")}, and more.`;

  return buildPageMetadata({
    title: "Tech Stack",
    ogTitle: `Tech Stack — ${profile.fullName}`,
    description,
    path: "/tech-stack",
    ogImage: "/og/tech-stack.png",
    ogAlt: `Tech Stack — TypeScript, Python, Rust, MCP, and Cloud tools used by ${profile.fullName}`,
    iconUrl: "/icons/tech-stack.png?v=2",
    iconType: "image/png",
    keywords: [...topTools, "Developer Tech Stack", "AI Engineering Stack"],
  });
}

export default async function TechStackPage() {
  const { techStack, profile } = await portfolioDataService.getBundle();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Tech Stack", path: "/tech-stack" },
  ]);
  const pageJsonLd = buildWebPageJsonLd({
    type: "CollectionPage",
    name: `Tech Stack — ${profile.fullName}`,
    description:
      "Languages, frameworks, databases, cloud platforms, developer tools, and AI workflows.",
    path: "/tech-stack",
    ogImage: "/og/tech-stack.png",
  });

  return (
    <div className="relative mx-auto w-full max-w-[var(--maxw)] px-[var(--gutter)] pt-5 pb-[60px]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([breadcrumbJsonLd, pageJsonLd]),
        }}
      />
      <SpeakingOrbits />
      <CornerSprig className="text-ink opacity-[0.09] [animation-delay:-3.2s] min-[861px]:-top-3 min-[861px]:-right-6 min-[861px]:w-[clamp(140px,16vw,220px)] min-[861px]:opacity-[0.11]" />
      <div className="relative z-[2] mt-[30px] mb-[30px] flex flex-col gap-2.5 min-[861px]:mt-[50px] min-[861px]:mb-10">
        <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
          03 / TECH STACK
        </span>
        <h1 className="m-0 font-display text-[clamp(2.6rem,6vw,5rem)] leading-none font-normal tracking-[-0.025em] text-ink">
          Tech <em className="font-serif italic">stack</em>
        </h1>
      </div>

      <TechStackList groups={techStack} />
    </div>
  );
}
