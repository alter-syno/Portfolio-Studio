import type { Metadata } from "next";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
} from "@/Config/SeoHelpers";
import { PottedBotanical } from "@/UI/Decorations/BotanicalPlants";
import { ProjectList } from "@/UI/Sections/ProjectList";
import { portfolioDataService } from "@/Services/PortfolioDataService";

export async function generateMetadata(): Promise<Metadata> {
  const { projects, profile } = await portfolioDataService.getBundle();
  const description = `Explore ${projects.length} open-source projects, MCP server tools, AI utilities, and full-stack software built by ${profile.fullName}.`;

  return buildPageMetadata({
    title: "Projects",
    ogTitle: `Projects — ${profile.fullName}`,
    description,
    path: "/projects",
    ogImage: "/og/projects.png",
    ogAlt: `Side Projects — Open Source & AI Utilities by ${profile.fullName}`,
    iconUrl: "/icons/projects.svg?v=2",
    iconType: "image/svg+xml",
    keywords: [
      ...projects.map((p) => p.title),
      "Open Source Projects",
      "MCP Server Tools",
      "AI Developer Portfolio",
    ],
  });
}

export default async function ProjectsPage() {
  const { projects, profile } = await portfolioDataService.getBundle();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Projects", path: "/projects" },
  ]);
  const pageJsonLd = buildWebPageJsonLd({
    type: "CollectionPage",
    name: `Projects — ${profile.fullName}`,
    description: `Side projects, MCP server tools, AI experiments, and open-source software by ${profile.fullName}.`,
    path: "/projects",
    ogImage: "/og/projects.png",
    items: projects.map((p) => ({ name: p.title, url: p.url })),
  });

  return (
    <div className="relative mx-auto w-full max-w-[var(--maxw)] px-[var(--gutter)] pt-5 pb-[60px]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([breadcrumbJsonLd, pageJsonLd]),
        }}
      />
      <PottedBotanical />
      <div className="relative z-[2] mt-[30px] mb-[30px] flex flex-col gap-2.5 min-[861px]:mt-[50px] min-[861px]:mb-10">
        <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
          04 / PROJECTS
        </span>
        <h1 className="m-0 font-display text-[clamp(2.6rem,6vw,5rem)] leading-none font-normal tracking-[-0.025em] text-ink">
          Side <em className="font-serif italic">projects</em>
        </h1>
      </div>

      <ProjectList projects={projects} githubUrl={profile.githubUrl} />
    </div>
  );
}
