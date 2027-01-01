import type { Metadata } from "next";
import { SEO_DEFAULTS, SITE_URL } from "@/Config/Site";

export interface PageSeoInput {
  title: string;
  ogTitle?: string;
  description: string;
  path: string;
  ogImage: string;
  ogAlt: string;
  iconUrl: string;
  iconType: "image/png" | "image/svg+xml";
  keywords?: string[];
  type?: "website" | "profile" | "article";
}

export function buildPageMetadata(input: PageSeoInput): Metadata {
  const fullOgTitle =
    input.ogTitle || `${input.title} — ${SEO_DEFAULTS.siteName}`;
  const mergedKeywords = Array.from(
    new Set([...(input.keywords ?? []), ...SEO_DEFAULTS.keywords])
  );

  return {
    title: input.title,
    description: input.description,
    keywords: mergedKeywords,
    alternates: { canonical: input.path },
    icons: {
      icon: [{ url: input.iconUrl, type: input.iconType }],
      shortcut: [input.iconUrl],
      apple: [{ url: input.iconUrl, type: input.iconType }],
    },
    openGraph: {
      type: input.type ?? "website",
      locale: SEO_DEFAULTS.locale,
      siteName: SEO_DEFAULTS.siteName,
      title: fullOgTitle,
      description: input.description,
      url: `${SITE_URL}${input.path}`,
      images: [
        {
          url: input.ogImage,
          width: 1200,
          height: 630,
          alt: input.ogAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullOgTitle,
      description: input.description,
      images: [input.ogImage],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export function buildBreadcrumbJsonLd(
  crumbs: { name: string; path: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: SITE_URL,
      },
      ...crumbs.map((crumb, idx) => ({
        "@type": "ListItem",
        position: idx + 2,
        name: crumb.name,
        item: `${SITE_URL}${crumb.path}`,
      })),
    ],
  };
}

export function buildWebPageJsonLd(params: {
  type:
    | "WebPage"
    | "AboutPage"
    | "ContactPage"
    | "CollectionPage"
    | "ProfilePage"
    | "Blog";
  name: string;
  description: string;
  path: string;
  ogImage: string;
  items?: { name: string; url: string }[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": params.type,
    name: params.name,
    description: params.description,
    url: `${SITE_URL}${params.path}`,
    primaryImageOfPage: `${SITE_URL}${params.ogImage}`,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#person` },
    inLanguage: "en-US",
    ...(params.items && params.items.length > 0
      ? {
          mainEntity: {
            "@type": "ItemList",
            itemListElement: params.items.map((item, idx) => ({
              "@type": "ListItem",
              position: idx + 1,
              name: item.name,
              url: item.url.startsWith("http")
                ? item.url
                : `${SITE_URL}${item.url}`,
            })),
          },
        }
      : {}),
  };
}
