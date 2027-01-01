use std::collections::HashMap;

use portfolio_server::models::{
    ArticleSectionDoc, FavoriteTrack, NextUpBanner, PortraitMedia, StudyResourceDoc, TvFrame,
};
use serde::Deserialize;

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LocalImageEntry {
    pub file: String,
    pub public_id: String,
    pub fallback: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ProfileSeed {
    pub first_name: String,
    pub last_name: String,
    pub full_name: String,
    pub role: String,
    pub email: String,
    pub github_url: String,
    pub blog_url: String,
    pub cv_url: String,
    pub hero_bio: String,
    pub about_short_bio: String,
    pub about_long_bio: Vec<String>,
    pub footer_subtext: String,
    pub next_up: NextUpBanner,
    pub portrait: PortraitMedia,
    pub favorite_track: FavoriteTrack,
    pub tv_frames: Vec<TvFrame>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HeroPhotoSeed {
    pub id: String,
    pub slot: String,
    pub local_image_key: Option<String>,
    pub src: String,
    pub alt: String,
    pub sort_order: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SocialSeed {
    pub id: String,
    pub name: String,
    pub handle: String,
    pub url: String,
    pub icon: String,
    pub sort_order: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ExperienceSeed {
    pub id: String,
    pub role: String,
    pub company: String,
    pub company_url: Option<String>,
    pub period: String,
    pub location: String,
    pub summary: String,
    pub sort_order: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EducationSeed {
    pub id: String,
    pub degree: String,
    pub details: String,
    pub institution: String,
    pub institution_url: String,
    pub period: String,
    pub sort_order: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TechStackSeed {
    pub id: String,
    pub category: String,
    pub group: String,
    pub since: String,
    pub items: Vec<String>,
    pub tone: String,
    pub sort_order: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ProjectSeed {
    pub id: String,
    pub title: String,
    pub tagline: String,
    pub year: String,
    pub tags: Vec<String>,
    pub url: String,
    pub featured: bool,
    pub tone: String,
    pub sort_order: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ContentItemSeed {
    pub id: String,
    pub article_slug: Option<String>,
    pub kind: String,
    pub date: String,
    pub title: String,
    pub description: String,
    pub host: String,
    pub url: String,
    pub tone: String,
    pub thumbnail: String,
    pub sort_order: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ArticleSeed {
    pub id: String,
    pub slug: String,
    pub date: String,
    pub read_time: String,
    pub title: String,
    pub description: String,
    pub tone: String,
    pub tags: Vec<String>,
    pub thumbnail: String,
    pub published: bool,
    pub sort_order: i32,
    pub sections: Vec<ArticleSectionDoc>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StudyTrackSeed {
    pub id: String,
    pub name: String,
    pub tagline: String,
    pub tone: String,
    pub why: String,
    pub focus_areas: Vec<String>,
    pub build_targets: Vec<String>,
    pub resources: Vec<StudyResourceDoc>,
    pub sort_order: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ComparisonRowSeed {
    pub id: String,
    pub dimension: String,
    pub go: String,
    pub rust: String,
    pub sort_order: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ServiceSeed {
    pub id: String,
    pub number: String,
    pub title: String,
    pub tagline: String,
    pub description: String,
    pub deliverables: Vec<String>,
    pub turnaround: String,
    pub ideal_for: String,
    pub cta_subject: String,
    pub tone: String,
    pub active: bool,
    pub sort_order: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GuestbookSeed {
    pub id: String,
    pub name: String,
    pub handle: Option<String>,
    pub website: Option<String>,
    pub message: String,
    pub approved: bool,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PortfolioSeedBundle {
    pub local_images: HashMap<String, LocalImageEntry>,
    pub profile: ProfileSeed,
    pub hero_photos: Vec<HeroPhotoSeed>,
    pub socials: Vec<SocialSeed>,
    pub experiences: Vec<ExperienceSeed>,
    pub education: Vec<EducationSeed>,
    pub tech_stack: Vec<TechStackSeed>,
    pub projects: Vec<ProjectSeed>,
    pub content_items: Vec<ContentItemSeed>,
    pub articles: Vec<ArticleSeed>,
    pub study_tracks: Vec<StudyTrackSeed>,
    pub comparison_rows: Vec<ComparisonRowSeed>,
    #[serde(default)]
    pub services: Vec<ServiceSeed>,
    #[serde(default)]
    pub guestbook_entries: Vec<GuestbookSeed>,
}
