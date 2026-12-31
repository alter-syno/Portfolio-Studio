import { describe, expect, it } from "vitest";
import {
  CONTENT_ITEMS,
  EDUCATION,
  EXPERIENCES,
  HERO_PHOTOS,
  SITE_PROFILE,
  SOCIAL_LINKS,
  TECH_STACK,
} from "@/Data";

describe("portfolio data integrity", () => {
  it("defines required profile fields and 4 hero collage photos", () => {
    expect(SITE_PROFILE.fullName).toBeTruthy();
    expect(SITE_PROFILE.email).toContain("@");
    expect(HERO_PHOTOS).toHaveLength(4);
    expect(HERO_PHOTOS.map((p) => p.slot)).toEqual([
      "shrine",
      "friends",
      "market",
      "hiking",
    ]);
  });

  it("includes 6 social links, experience, and education entries", () => {
    expect(SOCIAL_LINKS).toHaveLength(6);
    expect(EXPERIENCES.length).toBeGreaterThan(0);
    expect(EDUCATION.length).toBeGreaterThan(0);
  });

  it("includes both core and ai & infra tech stack categories", () => {
    const core = TECH_STACK.filter((g) => g.group === "core");
    const aiInfra = TECH_STACK.filter((g) => g.group === "ai-infra");
    expect(core.length).toBeGreaterThan(0);
    expect(aiInfra.length).toBeGreaterThan(0);
  });

  it("includes articles and videos with valid thumbnails", () => {
    const articles = CONTENT_ITEMS.filter((c) => c.kind === "article");
    const videos = CONTENT_ITEMS.filter((c) => c.kind === "video");
    expect(articles.length).toBeGreaterThan(0);
    expect(videos.length).toBeGreaterThan(0);
    for (const item of CONTENT_ITEMS) {
      expect(item.thumbnail).toMatch(/^(https?:\/\/|\/images\/)/);
    }
  });
});
