import type { Metadata } from "next";
import { PottedBotanical } from "@/UI/Decorations/BotanicalPlants";
import { ProjectList } from "@/UI/Sections/ProjectList";
import { portfolioDataService } from "@/Services/PortfolioDataService";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Side projects, MCP server tools, AI experiments, and open-source work by Jhon Ladines.",
  alternates: { canonical: "/projects" },
  icons: {
    icon: [{ url: "/icons/projects.svg?v=2", type: "image/svg+xml" }],
    shortcut: ["/icons/projects.svg?v=2"],
    apple: [{ url: "/icons/projects.svg?v=2", type: "image/svg+xml" }],
  },
  openGraph: {
    title: "Projects — Jhon Ladines",
    description: "Side projects, experiments, and open-source tools.",
    url: "/projects",
    images: [
      {
        url: "/og/projects.png",
        width: 1200,
        height: 630,
        alt: "Side Projects — Open Source & AI Utilities by Jhon Ladines",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Projects — Jhon Ladines",
    description: "Side projects, experiments, and open-source tools.",
    images: ["/og/projects.png"],
  },
};

export default async function ProjectsPage() {
  const { projects, profile } = await portfolioDataService.getBundle();
  return (
    <div className="relative mx-auto w-full max-w-[var(--maxw)] px-[var(--gutter)] pt-5 pb-[60px]">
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
