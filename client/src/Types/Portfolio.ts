export type ToneKey = "forest" | "maroon" | "navy" | "brown";

export interface HeroPhoto {
  id: string;
  src: string;
  alt: string;
  slot: "shrine" | "friends" | "market" | "hiking";
}

export interface SocialLink {
  name: string;
  handle: string;
  url: string;
  icon: "github" | "linkedin" | "youtube" | "instagram" | "discord" | "tiktok";
}

export interface ExperienceItem {
  role: string;
  company: string;
  companyUrl?: string;
  period: string;
  location: string;
  summary: string;
}

export interface EducationItem {
  degree: string;
  details: string;
  institution: string;
  institutionUrl: string;
  period: string;
}

export interface TechStackGroup {
  id: string;
  category: string;
  group: "core" | "ai-infra";
  since: string;
  items: string[];
  tone: ToneKey;
}

export interface ContentItem {
  id: string;
  kind: "video" | "article";
  date: string;
  title: string;
  description: string;
  host: string;
  url: string;
  tone: ToneKey;
  thumbnail: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  tagline: string;
  year: string;
  tags: string[];
  url: string;
  featured?: boolean;
  tone: ToneKey;
}

export interface ArticleSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  code?: string;
}

export interface ArticleEntry {
  slug: string;
  date: string;
  readTime: string;
  title: string;
  description: string;
  tone: ToneKey;
  tags: string[];
  thumbnail: string;
  sections: ArticleSection[];
}

export interface StudyTrack {
  id: "go" | "rust";
  name: string;
  tagline: string;
  tone: "navy" | "brown";
  why: string;
  focusAreas: string[];
  buildTargets: string[];
  resources: { label: string; url: string }[];
}

export interface ComparisonRow {
  dimension: string;
  go: string;
  rust: string;
}

export interface ServiceOffering {
  id: string;
  number: string;
  title: string;
  tagline: string;
  description: string;
  deliverables: string[];
  turnaround: string;
  idealFor: string;
  ctaSubject: string;
  tone: ToneKey;
  active?: boolean;
  sortOrder?: number;
}

export interface GuestbookEntry {
  id: string;
  authorId?: string | null;
  authorAvatar?: string | null;
  authorProvider?: string | null;
  name: string;
  handle?: string | null;
  website?: string | null;
  message: string;
  images?: string[];
  reactions: string[];
  pinned?: boolean;
  approved: boolean;
  editedBy?: "user" | "admin" | null;
  createdAt: string;
  updatedAt?: string | null;
}
