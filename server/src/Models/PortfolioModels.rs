use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};

pub const PRIMARY_PROFILE_ID: &str = "primary";

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct NextUpBanner {
    pub label: String,
    pub event: String,
    pub meta: String,
    pub url: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PortraitMedia {
    pub src: String,
    pub alt: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FavoriteTrack {
    pub title: String,
    pub artist: String,
    pub url: String,
    pub cover: String,
    pub youtube_video_id: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TvFrame {
    pub src: String,
    pub alt: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SiteProfileDoc {
    pub id: String,
    pub owner_admin_id: String,
    pub updated_by_admin_id: Option<String>,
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
    pub footer_mountains_src: Option<String>,
    pub claude_code_mascot_src: Option<String>,
    pub next_up: NextUpBanner,
    pub portrait: PortraitMedia,
    pub favorite_track: FavoriteTrack,
    pub tv_frames: Vec<TvFrame>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HeroPhotoDoc {
    pub id: String,
    pub profile_id: String,
    pub owner_admin_id: String,
    pub slot: String,
    pub src: String,
    pub alt: String,
    #[serde(default)]
    pub sort_order: i32,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SocialLinkDoc {
    pub id: String,
    pub profile_id: String,
    pub owner_admin_id: String,
    pub name: String,
    pub handle: String,
    pub url: String,
    pub icon: String,
    #[serde(default)]
    pub sort_order: i32,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ExperienceDoc {
    pub id: String,
    pub profile_id: String,
    pub owner_admin_id: String,
    pub role: String,
    pub company: String,
    pub company_url: Option<String>,
    pub period: String,
    pub location: String,
    pub summary: String,
    #[serde(default)]
    pub sort_order: i32,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EducationDoc {
    pub id: String,
    pub profile_id: String,
    pub owner_admin_id: String,
    pub degree: String,
    pub details: String,
    pub institution: String,
    pub institution_url: String,
    pub period: String,
    #[serde(default)]
    pub sort_order: i32,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TechStackDoc {
    pub id: String,
    pub profile_id: String,
    pub owner_admin_id: String,
    pub category: String,
    pub group: String,
    pub since: String,
    pub items: Vec<String>,
    pub tone: String,
    #[serde(default)]
    pub sort_order: i32,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ProjectDoc {
    pub id: String,
    pub profile_id: String,
    pub owner_admin_id: String,
    pub title: String,
    pub tagline: String,
    pub year: String,
    pub tags: Vec<String>,
    pub url: String,
    #[serde(default)]
    pub featured: bool,
    pub tone: String,
    #[serde(default)]
    pub sort_order: i32,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ContentItemDoc {
    pub id: String,
    pub profile_id: String,
    pub owner_admin_id: String,
    pub article_slug: Option<String>,
    pub kind: String,
    pub date: String,
    pub title: String,
    pub description: String,
    pub host: String,
    pub url: String,
    pub tone: String,
    pub thumbnail: String,
    #[serde(default)]
    pub sort_order: i32,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ArticleSectionDoc {
    pub heading: String,
    pub paragraphs: Vec<String>,
    pub bullets: Option<Vec<String>>,
    pub code: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ArticleDoc {
    pub id: String,
    pub profile_id: String,
    pub owner_admin_id: String,
    pub slug: String,
    pub date: String,
    pub read_time: String,
    pub title: String,
    pub description: String,
    pub tone: String,
    pub tags: Vec<String>,
    pub thumbnail: String,
    pub sections: Vec<ArticleSectionDoc>,
    #[serde(default = "default_published")]
    pub published: bool,
    #[serde(default)]
    pub sort_order: i32,
    pub updated_at: DateTime<Utc>,
}

fn default_published() -> bool {
    true
}

#[path = "PortfolioExtraModels.rs"]
pub mod extra;
pub use extra::{
    AuditLogDoc, ComparisonRowDoc, ContactMessageDoc, GuestbookEntryDoc, GuestbookProfileDoc,
    PortfolioBundleResponse, ServiceOfferingDoc, StudyResourceDoc, StudyTrackDoc,
};
