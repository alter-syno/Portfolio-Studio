import { z } from "zod";
import type { PortfolioResourceKey } from "@/Infrastructure/Routes/RouteRegistry";
import {
  GuestbookAdminSchema,
  ServiceOfferingSchema,
} from "@/Validators/CommunityValidator";

const ToneSchema = z.enum(["forest", "maroon", "navy", "brown"]);

const UrlOrPathSchema = z
  .string()
  .trim()
  .refine(
    (v) =>
      v.startsWith("https://") || v.startsWith("http://") || v.startsWith("/"),
    "Must be a valid http(s) URL or relative path starting with /"
  );

export const ProfilePayloadSchema = z.object({
  id: z.string().default("primary"),
  ownerAdminId: z.string().default("system"),
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  fullName: z.string().trim().min(1).max(160),
  role: z.string().trim().min(1).max(160),
  email: z.string().trim().email(),
  githubUrl: UrlOrPathSchema,
  blogUrl: UrlOrPathSchema,
  cvUrl: UrlOrPathSchema,
  heroBio: z.string().trim().min(1).max(1200),
  aboutShortBio: z.string().trim().min(1).max(1600),
  aboutLongBio: z.array(z.string().trim().min(1)).min(1),
  footerSubtext: z.string().trim().min(1).max(500),
  footerMountainsSrc: UrlOrPathSchema.nullable().optional(),
  claudeCodeMascotSrc: UrlOrPathSchema.nullable().optional(),
  nextUp: z.object({
    label: z.string().trim().min(1),
    event: z.string().trim().min(1),
    meta: z.string().trim().min(1),
    url: UrlOrPathSchema,
  }),
  portrait: z.object({
    src: UrlOrPathSchema,
    alt: z.string().trim().min(1),
  }),
  favoriteTrack: z.object({
    title: z.string().trim().min(1),
    artist: z.string().trim().min(1),
    url: UrlOrPathSchema,
    cover: UrlOrPathSchema,
    youtubeVideoId: z.string().trim().min(1),
  }),
  tvFrames: z
    .array(
      z.object({
        src: UrlOrPathSchema,
        alt: z.string().trim().min(1),
      })
    )
    .default([]),
  updatedAt: z.string().optional(),
});

export const HeroPhotoPayloadSchema = z.object({
  id: z.string().default(""),
  profileId: z.string().default("primary"),
  ownerAdminId: z.string().default("system"),
  slot: z.enum(["shrine", "friends", "market", "hiking"]),
  src: UrlOrPathSchema,
  alt: z.string().trim().min(1).max(300),
  sortOrder: z.number().int().default(0),
  updatedAt: z.string().optional(),
});

export const SocialPayloadSchema = z.object({
  id: z.string().default(""),
  profileId: z.string().default("primary"),
  ownerAdminId: z.string().default("system"),
  name: z.string().trim().min(1).max(60),
  handle: z.string().trim().min(1).max(120),
  url: UrlOrPathSchema,
  icon: z.enum([
    "github",
    "linkedin",
    "youtube",
    "instagram",
    "discord",
    "tiktok",
  ]),
  sortOrder: z.number().int().default(0),
  updatedAt: z.string().optional(),
});

export const ExperiencePayloadSchema = z.object({
  id: z.string().default(""),
  profileId: z.string().default("primary"),
  ownerAdminId: z.string().default("system"),
  role: z.string().trim().min(1).max(120),
  company: z.string().trim().min(1).max(120),
  companyUrl: UrlOrPathSchema.nullable().optional().or(z.literal("")),
  period: z.string().trim().min(1).max(80),
  location: z.string().trim().min(1).max(120),
  summary: z.string().trim().min(1).max(1500),
  sortOrder: z.number().int().default(0),
  updatedAt: z.string().optional(),
});

export const EducationPayloadSchema = z.object({
  id: z.string().default(""),
  profileId: z.string().default("primary"),
  ownerAdminId: z.string().default("system"),
  degree: z.string().trim().min(1).max(160),
  details: z.string().trim().min(1).max(600),
  institution: z.string().trim().min(1).max(160),
  institutionUrl: UrlOrPathSchema,
  period: z.string().trim().min(1).max(80),
  sortOrder: z.number().int().default(0),
  updatedAt: z.string().optional(),
});

export const TechStackPayloadSchema = z.object({
  id: z.string().default(""),
  profileId: z.string().default("primary"),
  ownerAdminId: z.string().default("system"),
  category: z.string().trim().min(1).max(80),
  group: z.enum(["core", "ai-infra"]),
  since: z.string().trim().min(1).max(40),
  items: z.array(z.string().trim().min(1)).min(1),
  tone: ToneSchema,
  sortOrder: z.number().int().default(0),
  updatedAt: z.string().optional(),
});

export const ProjectPayloadSchema = z.object({
  id: z.string().default(""),
  profileId: z.string().default("primary"),
  ownerAdminId: z.string().default("system"),
  title: z.string().trim().min(1).max(160),
  tagline: z.string().trim().min(1).max(400),
  year: z.string().trim().min(1).max(20),
  tags: z.array(z.string().trim().min(1)).default([]),
  url: UrlOrPathSchema,
  featured: z.boolean().default(false),
  tone: ToneSchema,
  sortOrder: z.number().int().default(0),
  updatedAt: z.string().optional(),
});

export const ContentPayloadSchema = z.object({
  id: z.string().default(""),
  profileId: z.string().default("primary"),
  ownerAdminId: z.string().default("system"),
  articleSlug: z.string().trim().nullable().optional(),
  kind: z.enum(["video", "article"]),
  date: z.string().trim().min(1).max(40),
  title: z.string().trim().min(1).max(240),
  description: z.string().trim().min(1).max(1000),
  host: z.string().trim().min(1).max(80),
  url: UrlOrPathSchema,
  tone: ToneSchema,
  thumbnail: UrlOrPathSchema,
  sortOrder: z.number().int().default(0),
  updatedAt: z.string().optional(),
});

export const ArticlePayloadSchema = z.object({
  id: z.string().default(""),
  profileId: z.string().default("primary"),
  ownerAdminId: z.string().default("system"),
  slug: z
    .string()
    .trim()
    .regex(
      /^[a-z0-9-]+$/,
      "Slug must contain only lowercase letters, numbers, and hyphens"
    ),
  date: z.string().trim().min(1).max(40),
  readTime: z.string().trim().min(1).max(40),
  title: z.string().trim().min(1).max(240),
  description: z.string().trim().min(1).max(1000),
  tone: ToneSchema,
  tags: z.array(z.string().trim().min(1)).default([]),
  thumbnail: UrlOrPathSchema,
  sections: z
    .array(
      z.object({
        heading: z.string().trim().min(1),
        paragraphs: z.array(z.string().trim().min(1)).min(1),
        bullets: z.array(z.string().trim().min(1)).nullable().optional(),
        code: z.string().nullable().optional(),
      })
    )
    .min(1),
  published: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
  updatedAt: z.string().optional(),
});

export const StudyTrackPayloadSchema = z.object({
  id: z.string().default(""),
  profileId: z.string().default("primary"),
  ownerAdminId: z.string().default("system"),
  name: z.string().trim().min(1).max(80),
  tagline: z.string().trim().min(1).max(300),
  tone: ToneSchema,
  why: z.string().trim().min(1).max(2000),
  focusAreas: z.array(z.string().trim().min(1)).default([]),
  buildTargets: z.array(z.string().trim().min(1)).default([]),
  resources: z
    .array(
      z.object({
        label: z.string().trim().min(1),
        url: UrlOrPathSchema,
      })
    )
    .default([]),
  sortOrder: z.number().int().default(0),
  updatedAt: z.string().optional(),
});

export const ComparisonRowPayloadSchema = z.object({
  id: z.string().default(""),
  profileId: z.string().default("primary"),
  ownerAdminId: z.string().default("system"),
  dimension: z.string().trim().min(1).max(120),
  go: z.string().trim().min(1).max(500),
  rust: z.string().trim().min(1).max(500),
  sortOrder: z.number().int().default(0),
  updatedAt: z.string().optional(),
});

export const RESOURCE_VALIDATORS: Record<PortfolioResourceKey, z.ZodTypeAny> = {
  profile: ProfilePayloadSchema,
  "hero-photos": HeroPhotoPayloadSchema,
  socials: SocialPayloadSchema,
  experiences: ExperiencePayloadSchema,
  education: EducationPayloadSchema,
  "tech-stack": TechStackPayloadSchema,
  projects: ProjectPayloadSchema,
  content: ContentPayloadSchema,
  articles: ArticlePayloadSchema,
  "study-tracks": StudyTrackPayloadSchema,
  "comparison-rows": ComparisonRowPayloadSchema,
  services: ServiceOfferingSchema,
  guestbook: GuestbookAdminSchema,
};
