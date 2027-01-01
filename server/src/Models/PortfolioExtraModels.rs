use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};

use crate::models::{
    ArticleDoc, ContentItemDoc, EducationDoc, ExperienceDoc, HeroPhotoDoc, ProjectDoc,
    SiteProfileDoc, SocialLinkDoc, TechStackDoc,
};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StudyResourceDoc {
    pub label: String,
    pub url: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StudyTrackDoc {
    pub id: String,
    pub profile_id: String,
    pub owner_admin_id: String,
    pub name: String,
    pub tagline: String,
    pub tone: String,
    pub why: String,
    pub focus_areas: Vec<String>,
    pub build_targets: Vec<String>,
    pub resources: Vec<StudyResourceDoc>,
    #[serde(default)]
    pub sort_order: i32,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ComparisonRowDoc {
    pub id: String,
    pub profile_id: String,
    pub owner_admin_id: String,
    pub dimension: String,
    pub go: String,
    pub rust: String,
    #[serde(default)]
    pub sort_order: i32,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AuditLogDoc {
    #[serde(default)]
    pub id: String,
    pub admin_id: String,
    #[serde(default)]
    pub admin_username: String,
    pub admin_role: String,
    pub action: String,
    pub resource: String,
    pub resource_id: Option<String>,
    pub summary: String,
    #[serde(default = "Utc::now")]
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ContactMessageDoc {
    #[serde(default)]
    pub id: String,
    pub name: String,
    pub email: String,
    pub subject: String,
    pub message: String,
    #[serde(default = "default_message_status")]
    pub status: String,
    #[serde(default = "Utc::now")]
    pub created_at: DateTime<Utc>,
}

fn default_message_status() -> String {
    "new".to_string()
}

fn default_true() -> bool {
    true
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ServiceOfferingDoc {
    #[serde(default)]
    pub id: String,
    #[serde(default)]
    pub profile_id: String,
    #[serde(default)]
    pub owner_admin_id: String,
    pub number: String,
    pub title: String,
    pub tagline: String,
    pub description: String,
    #[serde(default)]
    pub deliverables: Vec<String>,
    pub turnaround: String,
    pub ideal_for: String,
    pub cta_subject: String,
    pub tone: String,
    #[serde(default = "default_true")]
    pub active: bool,
    #[serde(default)]
    pub sort_order: i32,
    #[serde(default = "Utc::now")]
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GuestbookEntryDoc {
    #[serde(default)]
    pub id: String,
    #[serde(default)]
    pub author_id: Option<String>,
    #[serde(default)]
    pub author_avatar: Option<String>,
    #[serde(default)]
    pub author_provider: Option<String>,
    pub name: String,
    #[serde(default)]
    pub handle: Option<String>,
    #[serde(default)]
    pub website: Option<String>,
    pub message: String,
    #[serde(default)]
    pub images: Vec<String>,
    #[serde(default)]
    pub reactions: Vec<String>,
    #[serde(default)]
    pub pinned: bool,
    #[serde(default = "default_true")]
    pub approved: bool,
    #[serde(default)]
    pub edited_by: Option<String>,
    #[serde(default = "Utc::now")]
    pub created_at: DateTime<Utc>,
    #[serde(default)]
    pub updated_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GuestbookProfileDoc {
    pub author_id: String,
    pub username: String,
    pub username_lower: String,
    #[serde(default)]
    pub website: Option<String>,
    #[serde(default)]
    pub avatar_url: Option<String>,
    #[serde(default = "Utc::now")]
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PortfolioBundleResponse {
    pub profile: Option<SiteProfileDoc>,
    pub hero_photos: Vec<HeroPhotoDoc>,
    pub socials: Vec<SocialLinkDoc>,
    pub experiences: Vec<ExperienceDoc>,
    pub education: Vec<EducationDoc>,
    pub tech_stack: Vec<TechStackDoc>,
    pub projects: Vec<ProjectDoc>,
    pub content_items: Vec<ContentItemDoc>,
    pub articles: Vec<ArticleDoc>,
    pub study_tracks: Vec<StudyTrackDoc>,
    pub comparison_rows: Vec<ComparisonRowDoc>,
    #[serde(default)]
    pub services: Vec<ServiceOfferingDoc>,
}
