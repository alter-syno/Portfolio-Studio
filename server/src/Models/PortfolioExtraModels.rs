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
}
