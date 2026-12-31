import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CornerSprig } from "@/UI/Decorations/BotanicalPlants";
import { ParallaxImage } from "@/UI/Decorations/ParallaxImage";
import { SITE_URL } from "@/Config/Site";
import { ARTICLES } from "@/Data";
import { portfolioDataService } from "@/Services/PortfolioDataService";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const { articles } = await portfolioDataService.getBundle();
  const source = articles.length > 0 ? articles : ARTICLES;
  return source.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await portfolioDataService.getArticleBySlug(slug);
  if (!article) return { title: "Article Not Found" };
  return {
    title: article.title,
    description: article.description,
    keywords: article.tags,
    alternates: { canonical: `/articles/${article.slug}` },
    icons: {
      icon: [{ url: "/icons/articles.png?v=2", type: "image/png" }],
      shortcut: ["/icons/articles.png?v=2"],
      apple: [{ url: "/icons/articles.png?v=2", type: "image/png" }],
    },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.description,
      url: `/articles/${article.slug}`,
      images: [
        {
          url: article.thumbnail || "/og/articles.png",
          width: 1200,
          height: 630,
          alt: `${article.title} — Jhon Ladines`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.description,
      images: [article.thumbnail || "/og/articles.png"],
    },
  };
}

export default async function ArticleDetailPage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const [{ articles, profile }, article] = await Promise.all([
    portfolioDataService.getBundle(),
    portfolioDataService.getArticleBySlug(slug),
  ]);
  if (!article) notFound();

  const currentIndex = articles.findIndex((a) => a.slug === slug);
  const nextArticle =
    articles[(currentIndex + 1) % articles.length] ?? articles[0];

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    image: article.thumbnail,
    url: `${SITE_URL}/articles/${article.slug}`,
    author: {
      "@type": "Person",
      name: profile.fullName,
      url: SITE_URL,
    },
    publisher: {
      "@type": "Person",
      name: profile.fullName,
      url: SITE_URL,
    },
    keywords: article.tags.join(", "),
  };

  return (
    <article
      className={`relative mx-auto w-full max-w-[var(--maxw)] px-[var(--gutter)] pt-5 pb-[60px] tone-${article.tone}`}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <CornerSprig />
      <div className="mx-auto mt-7 max-w-[780px]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-[18px]">
          <Link
            href="/articles"
            className="inline-flex items-center gap-1.5 font-mono text-[0.92rem] font-normal text-ink-soft underline decoration-1 underline-offset-[6px] transition-all duration-300 ease-[var(--ease)] hover:text-accent hover:underline-offset-[9px]"
          >
            ← All articles
          </Link>
          <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-ink-muted">
            {article.date} · {article.readTime}
          </span>
        </div>

        <header className="border-b border-rule pt-9 pb-[30px]">
          <h1 className="m-0 font-display text-[clamp(2.1rem,4.5vw,3.4rem)] leading-[1.06] font-normal tracking-[-0.02em] text-ink">
            {article.title}
          </h1>
          <p className="mt-[18px] mb-0 font-serif text-[1.15rem] leading-[1.6] text-ink-soft">
            {article.description}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center rounded-[2px] border border-rule bg-paper-card px-2.5 py-1 font-mono text-[0.76rem] leading-[1.3] text-ink"
              >
                {tag}
              </span>
            ))}
          </div>
          {article.thumbnail ? (
            <figure className="mt-7 mb-0 overflow-hidden rounded-[2px] border border-ink bg-paper-deep shadow-[6px_8px_0_var(--ink)]">
              <ParallaxImage
                src={article.thumbnail}
                alt={article.title}
                loading="eager"
                fetchPriority="high"
                className="aspect-[16/9] w-full object-cover"
              />
            </figure>
          ) : null}
        </header>

        <div className="flex flex-col gap-[34px] py-9">
          {article.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="m-0 mb-3 font-serif text-[1.55rem] leading-[1.25] font-normal text-ink">
                {section.heading}
              </h2>
              {section.paragraphs.map((p, i) => (
                <p key={i} className="m-0 mb-3.5 leading-[1.8] text-ink-soft">
                  {p}
                </p>
              ))}
              {section.bullets ? (
                <ul className="m-0 flex list-disc flex-col gap-1.5 pl-[18px] text-[0.86rem] leading-[1.6] text-ink-soft">
                  {section.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              ) : null}
              {section.code ? (
                <pre className="mt-4 mb-0 overflow-x-auto rounded-[2px] bg-[#161513] px-5 py-[18px] font-mono text-[0.82rem] leading-[1.6] text-[#ece5da]">
                  <code>{section.code}</code>
                </pre>
              ) : null}
            </section>
          ))}
        </div>

        <nav
          className="flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-7"
          aria-label="Article navigation"
        >
          <Link
            href="/content"
            className="inline-flex items-center gap-1.5 font-mono text-[0.92rem] font-normal text-ink-soft underline decoration-1 underline-offset-[6px] transition-all duration-300 ease-[var(--ease)] hover:text-accent hover:underline-offset-[9px]"
          >
            ← Back to Writing &amp; Content
          </Link>
          <Link
            href={`/articles/${nextArticle.slug}`}
            className="inline-flex items-center gap-1.5 font-mono text-[0.92rem] font-medium text-ink underline decoration-1 underline-offset-[6px] transition-all duration-300 ease-[var(--ease)] hover:text-accent hover:underline-offset-[9px]"
          >
            Next: {nextArticle.title} →
          </Link>
        </nav>
      </div>
    </article>
  );
}
