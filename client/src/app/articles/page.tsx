import type { Metadata } from "next";
import Link from "next/link";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
} from "@/Config/SeoHelpers";
import {
  CornerSprig,
  HeroBotanicalBranch,
} from "@/UI/Decorations/BotanicalPlants";
import { ContentCurves } from "@/UI/Decorations/Orbits";
import { portfolioDataService } from "@/Services/PortfolioDataService";

export async function generateMetadata(): Promise<Metadata> {
  const { articles, profile } = await portfolioDataService.getBundle();
  const tags = Array.from(new Set(articles.flatMap((a) => a.tags))).slice(0, 8);
  const description = `Practical guides on Agentic AI coding, building MCP servers, reusable skills, MD planning, and safe database integrations by ${profile.fullName}.`;

  return buildPageMetadata({
    title: "Articles — Agentic AI Coding",
    ogTitle: `Articles — Agentic AI Coding | ${profile.fullName}`,
    description,
    path: "/articles",
    ogImage: "/og/articles.png",
    ogAlt: `Articles & Notes — Agentic AI Coding & MCP Guides by ${profile.fullName}`,
    iconUrl: "/icons/articles.png?v=2",
    iconType: "image/png",
    keywords: [
      ...tags,
      "Agentic AI Coding Guides",
      "MCP Server Tutorial",
      "Spec-Driven Coding",
    ],
  });
}

export default async function ArticlesPage() {
  const { articles, profile } = await portfolioDataService.getBundle();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Articles", path: "/articles" },
  ]);
  const pageJsonLd = buildWebPageJsonLd({
    type: "Blog",
    name: `Articles — ${profile.fullName}`,
    description:
      "Practical guides on Agentic AI coding, MCP servers, reusable skills, and safe database integrations.",
    path: "/articles",
    ogImage: "/og/articles.png",
    items: articles.map((a) => ({
      name: a.title,
      url: `/articles/${a.slug}`,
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
      <HeroBotanicalBranch className="top-auto bottom-3 -left-[18px] w-[95px] min-[861px]:bottom-6 min-[861px]:-left-8 min-[861px]:w-[clamp(120px,13vw,180px)] min-[861px]:opacity-[0.12]" />
      <div className="relative z-[2] mt-[30px] mb-[30px] flex flex-col gap-2.5 min-[861px]:mt-[50px] min-[861px]:mb-10">
        <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
          WRITING / AGENTIC AI CODING
        </span>
        <h1 className="m-0 font-display text-[clamp(2.6rem,6vw,5rem)] leading-none font-normal tracking-[-0.025em] text-ink">
          Articles <em className="font-serif italic">&amp; notes</em>
        </h1>
      </div>

      <ul className="relative z-[2] m-0 list-none border-t border-rule p-0">
        {articles.map((article, idx) => {
          const serial = String(idx + 1).padStart(2, "0");
          return (
            <li
              key={article.slug}
              className={`index-item group relative border-b border-rule tone-${article.tone}`}
            >
              <Link
                href={`/articles/${article.slug}`}
                className="content-row grid grid-cols-[minmax(0,1fr)_20px] items-start gap-x-3 gap-y-2 py-[18px] pr-2 pl-1 transition-[padding-left,background-color] duration-300 ease-[var(--ease)] group-hover:bg-paper-hover group-hover:pl-[22px] min-[861px]:grid-cols-[120px_168px_1fr_minmax(120px,0.28fr)_28px] min-[861px]:items-center min-[861px]:gap-5 min-[861px]:py-[22px]"
              >
                <div className="col-start-1 row-start-1 flex flex-row flex-wrap items-baseline gap-x-3 gap-y-1.5 min-[861px]:col-auto min-[861px]:row-auto min-[861px]:flex-col min-[861px]:gap-1">
                  <span className="font-display text-[1.2rem] leading-none text-[var(--tone,var(--forest))] min-[861px]:text-[1.5rem]">
                    {serial}
                  </span>
                  <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
                    article
                  </span>
                  <span className="text-[0.68rem] uppercase tracking-[0.08em] text-ink-muted">
                    {article.date}
                  </span>
                </div>

                {article.thumbnail ? (
                  <div className="col-span-2 row-start-2 overflow-hidden rounded-[2px] border border-rule bg-paper-deep min-[861px]:col-auto min-[861px]:row-auto">
                    <img
                      src={article.thumbnail}
                      alt={article.title}
                      loading="lazy"
                      className="aspect-[16/9] w-full object-cover transition-transform duration-500 ease-[var(--ease)] group-hover:scale-[1.03]"
                    />
                  </div>
                ) : null}

                <div className="col-span-2 row-start-3 min-[861px]:col-span-1 min-[861px]:row-auto">
                  <h2 className="m-0 font-serif text-[1.12rem] leading-[1.15] font-normal text-ink transition-colors duration-200 group-hover:italic min-[861px]:text-[clamp(1.3rem,2vw,1.7rem)]">
                    {article.title}
                  </h2>
                  <p className="mt-2 mb-0 line-clamp-2 text-[0.85rem] leading-[1.55] text-ink-soft">
                    {article.description}
                  </p>
                </div>

                <div className="col-span-2 row-start-4 flex flex-col items-start gap-[3px] text-left text-[0.8rem] text-ink-soft min-[861px]:col-span-1 min-[861px]:row-auto min-[861px]:items-end min-[861px]:text-right">
                  <span>{article.readTime}</span>
                  <span className="text-[0.68rem] uppercase tracking-[0.08em] text-ink-muted">
                    {article.tags[0]}
                  </span>
                </div>

                <span
                  className="col-start-2 row-start-1 text-right font-mono text-[1.1rem] text-ink-muted transition-all duration-300 ease-[var(--ease)] group-hover:translate-x-[3px] group-hover:-translate-y-[3px] group-hover:rotate-8 group-hover:text-ink min-[861px]:col-auto min-[861px]:row-auto"
                  aria-hidden="true"
                >
                  →
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
