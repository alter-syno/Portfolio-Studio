use serde::Serialize;

use crate::models::{
    ArticleDoc, ComparisonRowDoc, ContactMessageDoc, ContentItemDoc, EducationDoc, ExperienceDoc,
    HeroPhotoDoc, ProjectDoc, SiteProfileDoc, SocialLinkDoc, StudyTrackDoc, TechStackDoc,
};

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ValidationErrorItem {
    pub field: String,
    pub message: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ValidationErrors {
    pub errors: Vec<ValidationErrorItem>,
}

impl ValidationErrors {
    pub fn new() -> Self {
        Self { errors: Vec::new() }
    }

    pub fn push(&mut self, field: &str, message: &str) {
        self.errors.push(ValidationErrorItem {
            field: field.to_string(),
            message: message.to_string(),
        });
    }

    pub fn is_empty(&self) -> bool {
        self.errors.is_empty()
    }

    pub fn into_result(self) -> Result<(), ValidationErrors> {
        if self.is_empty() {
            Ok(())
        } else {
            Err(self)
        }
    }
}

pub struct PortfolioValidator;

impl PortfolioValidator {
    fn require_non_empty(errs: &mut ValidationErrors, field: &str, val: &str, max_len: usize) {
        let trimmed = val.trim();
        if trimmed.is_empty() {
            errs.push(field, "is required and cannot be empty");
        } else if trimmed.len() > max_len {
            errs.push(field, &format!("must be at most {} characters", max_len));
        }
    }

    fn require_url_or_path(errs: &mut ValidationErrors, field: &str, val: &str) {
        let trimmed = val.trim();
        let ok = trimmed.starts_with("https://")
            || trimmed.starts_with("http://")
            || trimmed.starts_with('/');
        if !ok {
            errs.push(field, "must be a valid http(s) URL or relative path starting with /");
        }
    }

    fn require_tone(errs: &mut ValidationErrors, field: &str, val: &str) {
        if !matches!(val, "forest" | "maroon" | "navy" | "brown") {
            errs.push(field, "must be one of: forest, maroon, navy, brown");
        }
    }

    pub fn validate_profile(doc: &SiteProfileDoc) -> Result<(), ValidationErrors> {
        let mut errs = ValidationErrors::new();
        Self::require_non_empty(&mut errs, "firstName", &doc.first_name, 80);
        Self::require_non_empty(&mut errs, "lastName", &doc.last_name, 80);
        Self::require_non_empty(&mut errs, "fullName", &doc.full_name, 160);
        Self::require_non_empty(&mut errs, "role", &doc.role, 160);
        if !doc.email.contains('@') || !doc.email.contains('.') {
            errs.push("email", "must be a valid email address");
        }
        Self::require_url_or_path(&mut errs, "githubUrl", &doc.github_url);
        Self::require_url_or_path(&mut errs, "blogUrl", &doc.blog_url);
        Self::require_url_or_path(&mut errs, "cvUrl", &doc.cv_url);
        Self::require_non_empty(&mut errs, "heroBio", &doc.hero_bio, 1200);
        Self::require_non_empty(&mut errs, "aboutShortBio", &doc.about_short_bio, 1600);
        Self::require_url_or_path(&mut errs, "portrait.src", &doc.portrait.src);
        errs.into_result()
    }

    pub fn validate_hero_photo(doc: &HeroPhotoDoc) -> Result<(), ValidationErrors> {
        let mut errs = ValidationErrors::new();
        if !matches!(doc.slot.as_str(), "shrine" | "friends" | "market" | "hiking") {
            errs.push("slot", "must be one of: shrine, friends, market, hiking");
        }
        Self::require_url_or_path(&mut errs, "src", &doc.src);
        Self::require_non_empty(&mut errs, "alt", &doc.alt, 300);
        errs.into_result()
    }

    pub fn validate_social(doc: &SocialLinkDoc) -> Result<(), ValidationErrors> {
        let mut errs = ValidationErrors::new();
        Self::require_non_empty(&mut errs, "name", &doc.name, 60);
        Self::require_non_empty(&mut errs, "handle", &doc.handle, 120);
        Self::require_url_or_path(&mut errs, "url", &doc.url);
        if !matches!(
            doc.icon.as_str(),
            "github" | "linkedin" | "youtube" | "instagram" | "discord" | "tiktok"
        ) {
            errs.push("icon", "must be a supported social icon");
        }
        errs.into_result()
    }

    pub fn validate_experience(doc: &ExperienceDoc) -> Result<(), ValidationErrors> {
        let mut errs = ValidationErrors::new();
        Self::require_non_empty(&mut errs, "role", &doc.role, 120);
        Self::require_non_empty(&mut errs, "company", &doc.company, 120);
        if let Some(url) = &doc.company_url {
            if !url.trim().is_empty() {
                Self::require_url_or_path(&mut errs, "companyUrl", url);
            }
        }
        Self::require_non_empty(&mut errs, "period", &doc.period, 80);
        Self::require_non_empty(&mut errs, "location", &doc.location, 120);
        Self::require_non_empty(&mut errs, "summary", &doc.summary, 1500);
        errs.into_result()
    }

    pub fn validate_education(doc: &EducationDoc) -> Result<(), ValidationErrors> {
        let mut errs = ValidationErrors::new();
        Self::require_non_empty(&mut errs, "degree", &doc.degree, 160);
        Self::require_non_empty(&mut errs, "details", &doc.details, 600);
        Self::require_non_empty(&mut errs, "institution", &doc.institution, 160);
        Self::require_url_or_path(&mut errs, "institutionUrl", &doc.institution_url);
        Self::require_non_empty(&mut errs, "period", &doc.period, 80);
        errs.into_result()
    }

    pub fn validate_tech_stack(doc: &TechStackDoc) -> Result<(), ValidationErrors> {
        let mut errs = ValidationErrors::new();
        Self::require_non_empty(&mut errs, "category", &doc.category, 80);
        if !matches!(doc.group.as_str(), "core" | "ai-infra") {
            errs.push("group", "must be one of: core, ai-infra");
        }
        Self::require_non_empty(&mut errs, "since", &doc.since, 40);
        if doc.items.is_empty() {
            errs.push("items", "must contain at least one technology");
        }
        Self::require_tone(&mut errs, "tone", &doc.tone);
        errs.into_result()
    }

    pub fn validate_project(doc: &ProjectDoc) -> Result<(), ValidationErrors> {
        let mut errs = ValidationErrors::new();
        Self::require_non_empty(&mut errs, "title", &doc.title, 160);
        Self::require_non_empty(&mut errs, "tagline", &doc.tagline, 400);
        Self::require_non_empty(&mut errs, "year", &doc.year, 20);
        Self::require_url_or_path(&mut errs, "url", &doc.url);
        Self::require_tone(&mut errs, "tone", &doc.tone);
        errs.into_result()
    }

    pub fn validate_content_item(doc: &ContentItemDoc) -> Result<(), ValidationErrors> {
        let mut errs = ValidationErrors::new();
        if !matches!(doc.kind.as_str(), "video" | "article") {
            errs.push("kind", "must be one of: video, article");
        }
        Self::require_non_empty(&mut errs, "date", &doc.date, 40);
        Self::require_non_empty(&mut errs, "title", &doc.title, 240);
        Self::require_non_empty(&mut errs, "description", &doc.description, 1000);
        Self::require_non_empty(&mut errs, "host", &doc.host, 80);
        Self::require_url_or_path(&mut errs, "url", &doc.url);
        Self::require_url_or_path(&mut errs, "thumbnail", &doc.thumbnail);
        Self::require_tone(&mut errs, "tone", &doc.tone);
        errs.into_result()
    }

    pub fn validate_article(doc: &ArticleDoc) -> Result<(), ValidationErrors> {
        let mut errs = ValidationErrors::new();
        if doc.slug.is_empty()
            || !doc
                .slug
                .chars()
                .all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '-')
        {
            errs.push("slug", "must contain only lowercase letters, numbers, and hyphens");
        }
        Self::require_non_empty(&mut errs, "date", &doc.date, 40);
        Self::require_non_empty(&mut errs, "readTime", &doc.read_time, 40);
        Self::require_non_empty(&mut errs, "title", &doc.title, 240);
        Self::require_non_empty(&mut errs, "description", &doc.description, 1000);
        Self::require_url_or_path(&mut errs, "thumbnail", &doc.thumbnail);
        Self::require_tone(&mut errs, "tone", &doc.tone);
        if doc.sections.is_empty() {
            errs.push("sections", "must contain at least one section");
        }
        errs.into_result()
    }

    pub fn validate_study_track(doc: &StudyTrackDoc) -> Result<(), ValidationErrors> {
        let mut errs = ValidationErrors::new();
        Self::require_non_empty(&mut errs, "name", &doc.name, 80);
        Self::require_non_empty(&mut errs, "tagline", &doc.tagline, 300);
        Self::require_non_empty(&mut errs, "why", &doc.why, 2000);
        Self::require_tone(&mut errs, "tone", &doc.tone);
        errs.into_result()
    }

    pub fn validate_comparison_row(doc: &ComparisonRowDoc) -> Result<(), ValidationErrors> {
        let mut errs = ValidationErrors::new();
        Self::require_non_empty(&mut errs, "dimension", &doc.dimension, 120);
        Self::require_non_empty(&mut errs, "go", &doc.go, 500);
        Self::require_non_empty(&mut errs, "rust", &doc.rust, 500);
        errs.into_result()
    }

    pub fn validate_contact_message(doc: &ContactMessageDoc) -> Result<(), ValidationErrors> {
        let mut errs = ValidationErrors::new();
        Self::require_non_empty(&mut errs, "name", &doc.name, 120);
        if !doc.email.contains('@') || !doc.email.contains('.') || doc.email.len() > 160 {
            errs.push("email", "must be a valid email address");
        }
        Self::require_non_empty(&mut errs, "subject", &doc.subject, 160);
        Self::require_non_empty(&mut errs, "message", &doc.message, 4000);
        errs.into_result()
    }
}
