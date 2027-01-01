import type { MetadataRoute } from "next";
import { SITE_URL } from "@/Config/Site";
import { portfolioDataService } from "@/Services/PortfolioDataService";

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const { articles } = await portfolioDataService.getBundle();

  const staticRoutes = [
    { path: "/", priority: 1, changeFrequency: "weekly" as const },
    { path: "/about", priority: 0.9, changeFrequency: "monthly" as const },
    {
      path: "/tech-stack",
      priority: 0.85,
      changeFrequency: "monthly" as const,
    },
    { path: "/projects", priority: 0.85, changeFrequency: "weekly" as const },
    { path: "/services", priority: 0.85, changeFrequency: "monthly" as const },
    { path: "/content", priority: 0.85, changeFrequency: "weekly" as const },
    { path: "/articles", priority: 0.85, changeFrequency: "weekly" as const },
    { path: "/guestbook", priority: 0.75, changeFrequency: "daily" as const },
    { path: "/contact", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/stats", priority: 0.75, changeFrequency: "daily" as const },
    { path: "/nextup", priority: 0.7, changeFrequency: "monthly" as const },
  ];

  const articleRoutes = articles.map((article) => ({
    url: `${SITE_URL}/articles/${article.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.75,
  }));

  return [
    ...staticRoutes.map((route) => ({
      url: `${SITE_URL}${route.path === "/" ? "" : route.path}`,
      lastModified: now,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...articleRoutes,
  ];
}
