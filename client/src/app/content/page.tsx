import type { Metadata } from "next";
import { CornerSprig } from "@/UI/Decorations/BotanicalPlants";
import { ContentCurves } from "@/UI/Decorations/Orbits";
import { ContentList } from "@/UI/Sections/ContentList";
import { portfolioDataService } from "@/Services/PortfolioDataService";

export const metadata: Metadata = {
  title: "Content",
  description:
    "Technical articles, videos, benchmarks, and developer tutorials by Jhon Ladines.",
  alternates: { canonical: "/content" },
  icons: {
    icon: [{ url: "/icons/content.svg?v=2", type: "image/svg+xml" }],
    shortcut: ["/icons/content.svg?v=2"],
    apple: [{ url: "/icons/content.svg?v=2", type: "image/svg+xml" }],
  },
  openGraph: {
    title: "Writing & Content — Jhon Ladines",
    description:
      "Technical articles, videos, benchmarks, and developer tutorials.",
    url: "/content",
    images: [
      {
        url: "/og/content.png",
        width: 1200,
        height: 630,
        alt: "Writing & Content — Articles, Demos, and Tutorials by Jhon Ladines",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Writing & Content — Jhon Ladines",
    description:
      "Technical articles, videos, benchmarks, and developer tutorials.",
    images: ["/og/content.png"],
  },
};

export default async function ContentPage() {
  const { contentItems } = await portfolioDataService.getBundle();
  return (
    <div className="relative mx-auto w-full max-w-[var(--maxw)] px-[var(--gutter)] pt-5 pb-[60px]">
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
