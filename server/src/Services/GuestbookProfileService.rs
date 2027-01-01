use chrono::Utc;
use uuid::Uuid;

use crate::models::GuestbookProfileDoc;
use crate::services::portfolio_service::{PortfolioService, ServiceError};
use crate::validators::ValidationErrors;

fn sanitize_username_base(raw: &str) -> String {
    let cleaned: String = raw
        .trim()
        .trim_start_matches('@')
        .to_lowercase()
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || *c == '_' || *c == '-' || *c == '.')
        .take(24)
        .collect();
    if cleaned.len() >= 3 {
        cleaned
    } else {
        format!(
            "guest{}",
            Uuid::new_v4().simple().to_string()[..5].to_lowercase()
        )
    }
}

fn validate_username_value(raw: &str) -> Result<String, ValidationErrors> {
    let mut errs = ValidationErrors::new();
    let trimmed = raw.trim().trim_start_matches('@');
    if trimmed.len() < 3 || trimmed.len() > 30 {
        errs.push("username", "Username must be between 3 and 30 characters");
    } else if !trimmed
        .chars()
        .all(|c| c.is_ascii_alphanumeric() || c == '_' || c == '-' || c == '.')
    {
        errs.push(
            "username",
            "Username can only contain letters, numbers, dots, hyphens, and underscores",
        );
    }
    if errs.is_empty() {
        Ok(trimmed.to_string())
    } else {
        Err(errs)
    }
}

impl PortfolioService {
    pub async fn ensure_guestbook_profile(
        &self,
        author_id: &str,
        name: &str,
        preferred_handle: Option<&str>,
        website: Option<&str>,
        avatar_url: Option<&str>,
    ) -> Result<GuestbookProfileDoc, ServiceError> {
        let aid = author_id.trim();
        if aid.is_empty() {
            return Err(ServiceError::Forbidden("guestbook".into(), "profile".into()));
        }
        if let Some(mut existing) = self.repo.get_guestbook_profile_by_author(aid).await? {
            if let Some(av) = avatar_url.filter(|v| v.trim().starts_with("https://")) {
                if existing.avatar_url.as_deref() != Some(av.trim()) {
                    existing.avatar_url = Some(av.trim().to_string());
                    existing.updated_at = Utc::now();
                    self.repo.upsert_guestbook_profile(&existing).await?;
                }
                let _ = self.repo.sync_guestbook_author_avatar(aid, av.trim()).await;
            }
            return Ok(existing);
        }

        let seed = preferred_handle
            .filter(|h| !h.trim().trim_start_matches('@').is_empty())
            .unwrap_or(name);
        let base = sanitize_username_base(seed);
        let mut candidate = base.clone();
        let mut suffix: u32 = 2;
        while let Some(owner) = self
            .repo
            .find_guestbook_profile_by_username_lower(&candidate.to_lowercase())
            .await?
        {
            if owner.author_id == aid {
                break;
            }
            candidate = format!("{}{}", base, suffix);
            suffix += 1;
            if suffix > 99 {
                candidate = format!(
                    "{}-{}",
                    base,
                    &Uuid::new_v4().simple().to_string()[..4]
                );
                break;
            }
        }

        let clean_site = website
            .map(|w| w.trim().to_string())
            .filter(|w| w.starts_with("https://") || w.starts_with("http://"));
        let clean_avatar = avatar_url
            .map(|a| a.trim().to_string())
            .filter(|a| a.starts_with("https://"));

        let doc = GuestbookProfileDoc {
            author_id: aid.to_string(),
            username_lower: candidate.to_lowercase(),
            username: candidate,
            website: clean_site,
            avatar_url: clean_avatar,
            updated_at: Utc::now(),
        };
        self.repo.upsert_guestbook_profile(&doc).await?;
        let handle = format!("@{}", doc.username);
        let _ = self
            .repo
            .sync_guestbook_author_profile(
                aid,
                &handle,
                doc.website.as_deref(),
                doc.avatar_url.as_deref(),
            )
            .await;
        Ok(doc)
    }

    pub async fn update_guestbook_profile(
        &self,
        author_id: &str,
        raw_username: &str,
        raw_website: Option<String>,
        avatar_url: Option<String>,
    ) -> Result<GuestbookProfileDoc, ServiceError> {
        let aid = author_id.trim();
        if aid.is_empty() {
            return Err(ServiceError::Forbidden("guestbook".into(), "profile".into()));
        }
        let username = validate_username_value(raw_username).map_err(ServiceError::Validation)?;
        let username_lower = username.to_lowercase();

        let website = match raw_website {
            Some(ref w) if !w.trim().is_empty() => {
                let t = w.trim();
                if (!t.starts_with("https://") && !t.starts_with("http://")) || t.len() > 180 {
                    let mut errs = ValidationErrors::new();
                    errs.push("website", "Website must start with https:// or http://");
                    return Err(ServiceError::Validation(errs));
                }
                Some(t.to_string())
            }
            _ => None,
        };

        if let Some(owner) = self
            .repo
            .find_guestbook_profile_by_username_lower(&username_lower)
            .await?
        {
            if owner.author_id != aid {
                let mut errs = ValidationErrors::new();
                errs.push(
                    "username",
                    "That username is already taken. Please choose another.",
                );
                return Err(ServiceError::Validation(errs));
            }
        }

        let existing = self.repo.get_guestbook_profile_by_author(aid).await?;
        let clean_avatar = avatar_url
            .map(|a| a.trim().to_string())
            .filter(|a| a.starts_with("https://"))
            .or_else(|| existing.and_then(|e| e.avatar_url));

        let doc = GuestbookProfileDoc {
            author_id: aid.to_string(),
            username,
            username_lower,
            website,
            avatar_url: clean_avatar,
            updated_at: Utc::now(),
        };
        self.repo.upsert_guestbook_profile(&doc).await?;
        let handle = format!("@{}", doc.username);
        let _ = self
            .repo
            .sync_guestbook_author_profile(
                aid,
                &handle,
                doc.website.as_deref(),
                doc.avatar_url.as_deref(),
            )
            .await;
        Ok(doc)
    }
}
