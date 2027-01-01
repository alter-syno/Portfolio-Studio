import type { PortfolioResourceKey } from "@/Infrastructure/Routes/RouteRegistry";
import type { FormRecord } from "@/UI/Admin/Forms/FormPrimitives";

export const DEFAULT_TEMPLATES: Record<PortfolioResourceKey, FormRecord> = {
  profile: {
    firstName: "Jhon",
    lastName: "Ladines",
    fullName: "Jhon Ladines",
    role: "Agentic AI Developer · Freelancer",
    email: "contact@jhonladines.top",
    githubUrl: "https://github.com/alter-syno",
    blogUrl: "/articles",
    cvUrl: "/Jhon-Ladines-CV.pdf",
    heroBio: "",
    aboutShortBio: "",
    aboutLongBio: [""],
    footerSubtext: "",
    nextUp: { label: "NEXT UP", event: "", meta: "", url: "/nextup" },
    portrait: { src: "https://res.cloudinary.com/", alt: "Portrait" },
    favoriteTrack: {
      title: "",
      artist: "",
      url: "https://",
      cover: "https://",
      youtubeVideoId: "",
    },
    tvFrames: [],
  },
  "hero-photos": { slot: "shrine", src: "", alt: "Hero photo", sortOrder: 1 },
  socials: {
    name: "GitHub",
    handle: "@handle",
    url: "https://github.com/",
    icon: "github",
    sortOrder: 1,
  },
  experiences: {
    role: "Developer",
    company: "Company",
    companyUrl: "",
    period: "2026 — Now",
    location: "Remote",
    summary: "",
    sortOrder: 1,
  },
  education: {
    degree: "B.S. IT",
    details: "",
    institution: "University",
    institutionUrl: "https://",
    period: "2026",
    sortOrder: 1,
  },
  "tech-stack": {
    category: "Category",
    group: "core",
    since: "2026",
    items: ["TypeScript"],
    tone: "forest",
    sortOrder: 1,
  },
  projects: {
    title: "Project Name",
    tagline: "Short description",
    year: "2026",
    tags: ["Web", "AI"],
    url: "https://github.com/",
    featured: true,
    tone: "forest",
    sortOrder: 1,
  },
  content: {
    kind: "article",
    date: "DEC 2026",
    title: "Title",
    description: "Description",
    host: "Articles",
    url: "/articles/slug",
    tone: "forest",
    thumbnail: "",
    sortOrder: 1,
  },
  articles: {
    slug: "new-article",
    date: "DEC 2026",
    readTime: "5 min read",
    title: "Article Title",
    description: "Article summary",
    tone: "forest",
    tags: ["Guide"],
    thumbnail: "",
    published: true,
    sortOrder: 1,
    sections: [{ heading: "Introduction", paragraphs: ["First paragraph."] }],
  },
  "study-tracks": {
    name: "Rust",
    tagline: "Systems",
    tone: "brown",
    why: "Why",
    focusAreas: ["Fundamentals"],
    buildTargets: ["Project"],
    resources: [{ label: "Docs", url: "https://doc.rust-lang.org/" }],
    sortOrder: 1,
  },
  "comparison-rows": {
    dimension: "Performance",
    go: "Fast compiled",
    rust: "Zero-cost abstractions",
    sortOrder: 1,
  },
  services: {
    number: "05",
    title: "New Service",
    tagline: "Concise value statement",
    description: "Detailed scope of what is delivered.",
    deliverables: ["Typed implementation", "Documentation & handoff"],
    turnaround: "1 – 2 weeks",
    idealFor: "Startups & teams",
    ctaSubject: "Inquiry: New Service",
    tone: "forest",
    active: true,
    sortOrder: 5,
  },
  guestbook: {
    name: "Visitor",
    handle: "",
    website: "",
    message: "Great portfolio!",
    pinned: false,
    approved: true,
  },
};

export function getRecordPrimaryLabel(item: FormRecord): string {
  return String(
    item.title ??
      item.fullName ??
      item.name ??
      item.category ??
      item.role ??
      item.degree ??
      item.slot ??
      item.dimension ??
      "Item"
  );
}

export function getRecordSecondaryLabel(item: FormRecord): string {
  return String(
    item.tagline ??
      item.description ??
      item.message ??
      item.company ??
      item.institution ??
      item.handle ??
      item.since ??
      item.email ??
      item.alt ??
      ""
  );
}
