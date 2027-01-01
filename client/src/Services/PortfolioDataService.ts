import { createRustApiClient } from "@/Infrastructure/Http/RustApiClient";
import { RUST_API_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";
import {
  ARTICLES,
  COMPARISON_ROWS,
  CONTENT_ITEMS,
  EDUCATION,
  EXPERIENCES,
  HERO_PHOTOS,
  PROJECTS,
  SERVICES,
  SITE_PROFILE,
  SOCIAL_LINKS,
  STUDY_TRACKS,
  TECH_STACK,
} from "@/Data";
import type {
  ArticleEntry,
  ComparisonRow,
  ContentItem,
  EducationItem,
  ExperienceItem,
  HeroPhoto,
  ProjectItem,
  ServiceOffering,
  SocialLink,
  StudyTrack,
  TechStackGroup,
} from "@/Types/Portfolio";

export interface SiteProfileData {
  firstName: string;
  lastName: string;
  fullName: string;
  role: string;
  email: string;
  githubUrl: string;
  blogUrl: string;
  cvUrl: string;
  heroBio: string;
  aboutShortBio: string;
  aboutLongBio: string[];
  footerSubtext: string;
  nextUp: {
    label: string;
    event: string;
    meta: string;
    url: string;
  };
  portrait: {
    src: string;
    alt: string;
  };
  favoriteTrack: {
    title: string;
    artist: string;
    url: string;
    cover: string;
    youtubeVideoId: string;
  };
  tvFrames: { src: string; alt: string }[];
}

export interface PortfolioBundle {
  profile: SiteProfileData;
  heroPhotos: HeroPhoto[];
  socials: SocialLink[];
  experiences: ExperienceItem[];
  education: EducationItem[];
  techStack: TechStackGroup[];
  projects: ProjectItem[];
  contentItems: ContentItem[];
  articles: ArticleEntry[];
  studyTracks: StudyTrack[];
  comparisonRows: ComparisonRow[];
  services: ServiceOffering[];
}

function getFallbackBundle(): PortfolioBundle {
  return {
    profile: SITE_PROFILE,
    heroPhotos: HERO_PHOTOS,
    socials: SOCIAL_LINKS,
    experiences: EXPERIENCES,
    education: EDUCATION,
    techStack: TECH_STACK,
    projects: PROJECTS,
    contentItems: CONTENT_ITEMS,
    articles: ARTICLES,
    studyTracks: STUDY_TRACKS,
    comparisonRows: COMPARISON_ROWS,
    services: SERVICES,
  };
}

export class PortfolioDataService {
  public async getBundle(): Promise<PortfolioBundle> {
    try {
      const client = createRustApiClient();
      const raw = await client.request<{
        profile?: SiteProfileData | null;
        heroPhotos?: HeroPhoto[];
        socials?: SocialLink[];
        experiences?: ExperienceItem[];
        education?: EducationItem[];
        techStack?: TechStackGroup[];
        projects?: ProjectItem[];
        contentItems?: ContentItem[];
        articles?: ArticleEntry[];
        studyTracks?: StudyTrack[];
        comparisonRows?: ComparisonRow[];
        services?: ServiceOffering[];
      }>({
        method: "GET",
        path: RUST_API_ROUTES.bundle,
        revalidateSeconds: 30,
      });

      const fallback = getFallbackBundle();
      return {
        profile: raw.profile ?? fallback.profile,
        heroPhotos: raw.heroPhotos?.length
          ? raw.heroPhotos
          : fallback.heroPhotos,
        socials: raw.socials?.length ? raw.socials : fallback.socials,
        experiences: raw.experiences?.length
          ? raw.experiences
          : fallback.experiences,
        education: raw.education?.length ? raw.education : fallback.education,
        techStack: raw.techStack?.length ? raw.techStack : fallback.techStack,
        projects: Array.isArray(raw.projects)
          ? raw.projects
          : fallback.projects,
        contentItems: raw.contentItems?.length
          ? raw.contentItems
          : fallback.contentItems,
        articles: raw.articles?.length ? raw.articles : fallback.articles,
        studyTracks: raw.studyTracks?.length
          ? raw.studyTracks
          : fallback.studyTracks,
        comparisonRows: raw.comparisonRows?.length
          ? raw.comparisonRows
          : fallback.comparisonRows,
        services: raw.services?.length ? raw.services : fallback.services,
      };
    } catch {
      return getFallbackBundle();
    }
  }

  public async getArticleBySlug(
    slug: string
  ): Promise<ArticleEntry | undefined> {
    try {
      const client = createRustApiClient();
      const article = await client.request<ArticleEntry>({
        method: "GET",
        path: RUST_API_ROUTES.articleBySlug(slug),
        revalidateSeconds: 30,
      });
      if (article?.slug) return article;
    } catch {}
    return ARTICLES.find((a) => a.slug === slug);
  }
}

export const portfolioDataService = new PortfolioDataService();
