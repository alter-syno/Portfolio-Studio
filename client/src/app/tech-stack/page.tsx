import type { Metadata } from "next";
import { CornerSprig } from "@/UI/Decorations/BotanicalPlants";
import { SpeakingOrbits } from "@/UI/Decorations/Orbits";
import { TechStackList } from "@/UI/Sections/TechStackList";
import { portfolioDataService } from "@/Services/PortfolioDataService";

export const metadata: Metadata = {
  title: "Tech Stack",
  description:
    "Languages, frameworks, databases, cloud platforms, developer tools, and AI workflows used by Jhon Ladines.",
  alternates: { canonical: "/tech-stack" },
  icons: {
    icon: [{ url: "/icons/tech-stack.png?v=2", type: "image/png" }],
    shortcut: ["/icons/tech-stack.png?v=2"],
    apple: [{ url: "/icons/tech-stack.png?v=2", type: "image/png" }],
  },
  openGraph: {
    title: "Tech Stack — Jhon Ladines",
    description:
      "Languages, frameworks, databases, cloud platforms, developer tools, and AI workflows.",
    url: "/tech-stack",
    images: [
      {
        url: "/og/tech-stack.png",
        width: 1200,
        height: 630,
        alt: "Tech Stack — TypeScript, Python, MCP, and Cloud tools used by Jhon Ladines",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tech Stack — Jhon Ladines",
    description:
      "Languages, frameworks, databases, cloud platforms, developer tools, and AI workflows.",
    images: ["/og/tech-stack.png"],
  },
};

export default async function TechStackPage() {
  const { techStack } = await portfolioDataService.getBundle();
  return (
    <div className="relative mx-auto w-full max-w-[var(--maxw)] px-[var(--gutter)] pt-5 pb-[60px]">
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
