use crate::models::{GuestbookEntryDoc, ServiceOfferingDoc};
use crate::validators::ValidationErrors;

pub struct CommunityValidator;

impl CommunityValidator {
    pub fn validate_service(item: &ServiceOfferingDoc) -> Result<(), ValidationErrors> {
        let mut errs = ValidationErrors::new();
        if item.title.trim().len() < 3 {
            errs.push("title", "Service title must be at least 3 characters");
        }
        if item.tagline.trim().len() < 4 {
            errs.push("tagline", "Tagline must be at least 4 characters");
        }
        if item.description.trim().len() < 12 {
            errs.push("description", "Description must be at least 12 characters");
        }
        if item.deliverables.is_empty() {
            errs.push("deliverables", "Provide at least one deliverable");
        }
        if !matches!(item.tone.as_str(), "forest" | "maroon" | "navy" | "brown") {
            errs.push("tone", "Tone must be one of: forest, maroon, navy, brown");
        }
        if errs.is_empty() {
            Ok(())
        } else {
            Err(errs)
        }
    }

    pub fn validate_guestbook(entry: &GuestbookEntryDoc) -> Result<(), ValidationErrors> {
        let mut errs = ValidationErrors::new();
        let name = entry.name.trim();
        let msg = entry.message.trim();
        if name.len() < 2 || name.len() > 60 {
            errs.push("name", "Name must be between 2 and 60 characters");
        }
        if msg.len() < 4 || msg.len() > 400 {
            errs.push("message", "Message must be between 4 and 400 characters");
        }
        if let Some(site) = &entry.website {
            let trimmed = site.trim();
            if !trimmed.is_empty()
                && !trimmed.starts_with("https://")
                && !trimmed.starts_with("http://")
            {
                errs.push("website", "Website must start with https:// or http://");
            }
        }
        if entry.images.len() > 5 {
            errs.push("images", "You can attach up to 5 images per note");
        }
        for img in &entry.images {
            let trimmed = img.trim();
            if trimmed.is_empty() || !trimmed.starts_with("https://") || trimmed.len() > 500 {
                errs.push("images", "Each image must be a valid HTTPS URL");
                break;
            }
        }
        if errs.is_empty() {
            Ok(())
        } else {
            Err(errs)
        }
    }
}
