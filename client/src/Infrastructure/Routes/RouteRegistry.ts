export const RUST_API_ROUTES = {
  health: "/api/v1/health",
  bundle: "/api/v1/bundle",
  profile: "/api/v1/profile",
  heroPhotos: "/api/v1/hero-photos",
  socials: "/api/v1/socials",
  experiences: "/api/v1/experiences",
  education: "/api/v1/education",
  techStack: "/api/v1/tech-stack",
  projects: "/api/v1/projects",
  content: "/api/v1/content",
  articles: "/api/v1/articles",
  articleBySlug: (slug: string) =>
    `/api/v1/articles/slug/${encodeURIComponent(slug)}`,
  studyTracks: "/api/v1/study-tracks",
  comparisonRows: "/api/v1/comparison-rows",
  services: "/api/v1/services",
  guestbook: "/api/v1/guestbook",
  guestbookSyncAvatar: "/api/v1/guestbook/sync-avatar",
  guestbookProfileEnsure: "/api/v1/guestbook/profile/ensure",
  guestbookProfile: "/api/v1/guestbook/profile",
  guestbookItem: (id: string) => `/api/v1/guestbook/${encodeURIComponent(id)}`,
  guestbookReact: (id: string) =>
    `/api/v1/guestbook/${encodeURIComponent(id)}/react`,
  auditLogs: "/api/v1/audit-logs",
  contactMessages: "/api/v1/contact-messages",
  analyticsEvents: "/api/v1/analytics/events",
  analyticsSummary: (range: string, scope: string) =>
    `/api/v1/analytics/summary?range=${encodeURIComponent(range)}&scope=${encodeURIComponent(scope)}`,
  analyticsPublic: (range: string) =>
    `/api/v1/analytics/public?range=${encodeURIComponent(range)}`,
} as const;

export type PortfolioResourceKey =
  | "profile"
  | "hero-photos"
  | "socials"
  | "experiences"
  | "education"
  | "tech-stack"
  | "projects"
  | "content"
  | "articles"
  | "study-tracks"
  | "comparison-rows"
  | "services"
  | "guestbook";

export const RESOURCE_TO_RUST_PATH: Record<PortfolioResourceKey, string> = {
  profile: RUST_API_ROUTES.profile,
  "hero-photos": RUST_API_ROUTES.heroPhotos,
  socials: RUST_API_ROUTES.socials,
  experiences: RUST_API_ROUTES.experiences,
  education: RUST_API_ROUTES.education,
  "tech-stack": RUST_API_ROUTES.techStack,
  projects: RUST_API_ROUTES.projects,
  content: RUST_API_ROUTES.content,
  articles: RUST_API_ROUTES.articles,
  "study-tracks": RUST_API_ROUTES.studyTracks,
  "comparison-rows": RUST_API_ROUTES.comparisonRows,
  services: RUST_API_ROUTES.services,
  guestbook: RUST_API_ROUTES.guestbook,
};

export const RESOURCE_TO_PERMISSION: Record<PortfolioResourceKey, string> = {
  profile: "profile",
  "hero-photos": "hero_photos",
  socials: "socials",
  experiences: "experiences",
  education: "education",
  "tech-stack": "tech_stack",
  projects: "projects",
  content: "content",
  articles: "articles",
  "study-tracks": "study_tracks",
  "comparison-rows": "comparison_rows",
  services: "projects",
  guestbook: "content",
};

export const ADMIN_CLIENT_ROUTES = {
  login: "/admin/login",
  dashboard: "/admin",
  apiContent: (resource: PortfolioResourceKey) =>
    `/api/admin/content/${resource}`,
  apiContentItem: (resource: PortfolioResourceKey, id: string) =>
    `/api/admin/content/${resource}/${encodeURIComponent(id)}`,
  apiAdmins: "/api/admin/admins",
  apiAdminItem: (id: string) => `/api/admin/admins/${encodeURIComponent(id)}`,
  apiMediaUpload: "/api/admin/media/upload",
  apiAuditLogs: "/api/admin/audit-logs",
  apiAnalytics: (range: string, scope: string) =>
    `/api/admin/analytics?range=${encodeURIComponent(range)}&scope=${encodeURIComponent(scope)}`,
} as const;

export const PUBLIC_API_ROUTES = {
  contact: "/api/contact",
  guestbook: "/api/guestbook",
  guestbookProfile: "/api/guestbook/profile",
  guestbookUpload: "/api/guestbook/upload",
  guestbookItem: (id: string) => `/api/guestbook/${encodeURIComponent(id)}`,
  guestbookReact: (id: string) =>
    `/api/guestbook/${encodeURIComponent(id)}/react`,
  analyticsCollect: "/api/analytics/collect",
  analyticsPublic: (range: string) =>
    `/api/analytics/public?range=${encodeURIComponent(range)}`,
} as const;
