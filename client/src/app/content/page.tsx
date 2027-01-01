import type { Metadata } from "next";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
} from "@/Config/SeoHelpers";
import { CornerSprig } from "@/UI/Decorations/BotanicalPlants";
import { ContentCurves } from "@/UI/Decorations/Orbits";
import { ContentList } from "@/UI/Sections/ContentList";
import { portfolioDataService } from "@/Services/PortfolioDataService";

export async function generateMetadata(): Promise<Metadata> {
  const { contentItems, profile } = await portfolioDataService.getBundle();
  const description = `Browse ${contentItems.length} technical articles, YouTube tutorials, demos, and developer walkthroughs by ${profile.fullName}.`;

  return buildPageMetadata({
    title: "Content",
    ogTitle: `Writing & Content — ${profile.fullName}`,
    description,
    path: "/content",
    ogImage: "/og/content.png",
    ogAlt: `Writing & Content — Articles, Demos, and Tutorials by ${profile.fullName}`,
    iconUrl: "/icons/content.svg?v=2",
    iconType: "image/svg+xml",
    keywords: [
      "Developer Tutorials",
      "Coding Videos",
      "Technical Writing",
      "Agentic AI Guides",
    ],
  });
}

export default async function ContentPage() {
  const { contentItems, profile } = await portfolioDataService.getBundle();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Content", path: "/content" },
  ]);
  const pageJsonLd = buildWebPageJsonLd({
    type: "CollectionPage",
    name: `Writing & Content — ${profile.fullName}`,
    description:
      "Technical articles, videos, benchmarks, and developer tutorials.",
    path: "/content",
    ogImage: "/og/content.png",
    items: contentItems.slice(0, 12).map((c) => ({
      name: c.title,
      url: c.url,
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
      <CornerSprig />
      <div className="relative z-[2] mt-[30px] mb-[30px] flex flex-col gap-2.5 min-[861px]:mt-[50px] min-[861px]:mb-10">
        <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
          05 / CONTENT
        </span>
        <h1 className="m-0 font-display text-[clamp(2.6rem,6vw,5rem)] leading-none font-normal tracking-[-0.025em] text-ink">
          Writing &amp; <em className="font-serif italic">content</em>
        </h1>
      </div>

      <ContentList items={contentItems} />
    </div>
  );
}
