use bson::doc;
use chrono::Utc;
use uuid::Uuid;

use crate::community_validator::CommunityValidator;
use crate::models::{GuestbookEntryDoc, ServiceOfferingDoc, PRIMARY_PROFILE_ID};
use crate::security::RlsScope;
use crate::services::portfolio_service::{map_repo_err, PortfolioService, ServiceError};

impl PortfolioService {
    pub async fn list_services(
        &self,
        scope: &RlsScope,
    ) -> Result<Vec<ServiceOfferingDoc>, ServiceError> {
        let filter = if matches!(scope, RlsScope::PublicRead) {
            doc! { "active": true }
        } else {
            doc! {}
        };
        Ok(self.repo.list_sorted(self.repo.services(), filter).await?)
    }

    pub async fn save_service(
        &self,
        scope: &RlsScope,
        mut item: ServiceOfferingDoc,
        is_update: bool,
    ) -> Result<ServiceOfferingDoc, ServiceError> {
        let admin_id = Self::require_permission(
            scope,
            "projects",
            if is_update { "update" } else { "create" },
        )?;
        CommunityValidator::validate_service(&item).map_err(ServiceError::Validation)?;
        if item.id.trim().is_empty() {
            item.id = format!("srv-{}", Uuid::new_v4());
        }
        item.profile_id = PRIMARY_PROFILE_ID.to_string();
        item.owner_admin_id = admin_id;
        item.updated_at = Utc::now();
        self.repo
            .upsert_by_id(&self.repo.services(), &item.id, &item)
            .await?;
        self.cache.invalidate().await;
        Ok(item)
    }

    pub async fn delete_service(&self, scope: &RlsScope, id: &str) -> Result<(), ServiceError> {
        Self::require_permission(scope, "projects", "delete")?;
        let res = self
            .repo
            .delete_by_id(&self.repo.services(), id)
            .await
            .map_err(map_repo_err);
        if res.is_ok() {
            self.cache.invalidate().await;
        }
        res
    }

    pub async fn list_guestbook(
        &self,
        scope: &RlsScope,
    ) -> Result<Vec<GuestbookEntryDoc>, ServiceError> {
        let only_approved = matches!(scope, RlsScope::PublicRead);
        Ok(self.repo.list_guestbook_entries(only_approved, 150).await?)
    }

    pub async fn create_guestbook_entry(
        &self,
        mut entry: GuestbookEntryDoc,
    ) -> Result<GuestbookEntryDoc, ServiceError> {
        CommunityValidator::validate_guestbook(&entry).map_err(ServiceError::Validation)?;
        entry.id = format!("gb-{}", Uuid::new_v4());
        entry.name = entry.name.trim().to_string();
        entry.message = entry.message.trim().to_string();
        entry.handle = entry
            .handle
            .map(|h| h.trim().to_string())
            .filter(|h| !h.is_empty());
        entry.website = entry
            .website
            .map(|w| w.trim().to_string())
            .filter(|w| !w.is_empty());
        entry.images = entry
            .images
            .into_iter()
            .map(|u| u.trim().to_string())
            .filter(|u| !u.is_empty())
            .take(5)
            .collect();
        entry.reactions = Vec::new();
        entry.pinned = false;
        entry.approved = true;
        entry.edited_by = None;
        entry.created_at = Utc::now();
        entry.updated_at = None;
        self.repo.insert_guestbook_entry(&entry).await?;
        Ok(entry)
    }

    pub async fn update_guestbook_entry(
        &self,
        scope: &RlsScope,
        mut entry: GuestbookEntryDoc,
    ) -> Result<GuestbookEntryDoc, ServiceError> {
        let existing = self
            .repo
            .get_guestbook_entry(&entry.id)
            .await?
            .ok_or(ServiceError::NotFound)?;

        let is_admin = scope.can("content", "update");
        let is_owner = existing.author_id.is_some()
            && existing.author_id == entry.author_id;

        if !is_admin && !is_owner {
            return Err(ServiceError::Forbidden(
                "guestbook".into(),
                "update".into(),
            ));
        }

        CommunityValidator::validate_guestbook(&entry).map_err(ServiceError::Validation)?;
        entry.name = entry.name.trim().to_string();
        entry.message = entry.message.trim().to_string();
        entry.handle = entry
            .handle
            .map(|h| h.trim().to_string())
            .filter(|h| !h.is_empty());
        entry.website = entry
            .website
            .map(|w| w.trim().to_string())
            .filter(|w| !w.is_empty());
        entry.images = entry
            .images
            .into_iter()
            .map(|u| u.trim().to_string())
            .filter(|u| !u.is_empty())
            .take(5)
            .collect();

        let content_changed = entry.name != existing.name
            || entry.message != existing.message
            || entry.handle != existing.handle
            || entry.website != existing.website
            || entry.images != existing.images;

        entry.author_id = existing.author_id;
        entry.author_avatar = entry.author_avatar.or(existing.author_avatar);
        entry.author_provider = entry.author_provider.or(existing.author_provider);
        entry.reactions = existing.reactions;
        entry.created_at = existing.created_at;

        if content_changed {
            entry.updated_at = Some(Utc::now());
            entry.edited_by = Some(if is_admin { "admin" } else { "user" }.to_string());
        } else {
            entry.updated_at = existing.updated_at;
            entry.edited_by = existing.edited_by;
        }

        if !is_admin {
            entry.approved = existing.approved;
            entry.pinned = existing.pinned;
        }

        self.repo.upsert_guestbook_entry(&entry).await?;
        Ok(entry)
    }

    pub async fn delete_guestbook_entry(
        &self,
        scope: &RlsScope,
        id: &str,
        requester_author_id: Option<&str>,
    ) -> Result<(), ServiceError> {
        let existing = self
            .repo
            .get_guestbook_entry(id)
            .await?
            .ok_or(ServiceError::NotFound)?;

        let is_admin = scope.can("content", "delete");
        let is_owner = match (existing.author_id.as_deref(), requester_author_id) {
            (Some(a), Some(b)) => !a.is_empty() && a == b,
            _ => false,
        };

        if !is_admin && !is_owner {
            return Err(ServiceError::Forbidden(
                "guestbook".into(),
                "delete".into(),
            ));
        }

        self.repo
            .delete_guestbook_entry(id)
            .await
            .map_err(map_repo_err)
    }

    pub async fn toggle_guestbook_reaction(
        &self,
        id: &str,
        author_id: &str,
    ) -> Result<GuestbookEntryDoc, ServiceError> {
        let trimmed = author_id.trim();
        if trimmed.is_empty() {
            return Err(ServiceError::Forbidden("guestbook".into(), "react".into()));
        }
        let mut entry = self
            .repo
            .get_guestbook_entry(id)
            .await?
            .ok_or(ServiceError::NotFound)?;

        if let Some(pos) = entry.reactions.iter().position(|r| r == trimmed) {
            entry.reactions.remove(pos);
        } else {
            entry.reactions.push(trimmed.to_string());
        }
        self.repo.upsert_guestbook_entry(&entry).await?;
        Ok(entry)
    }

    pub async fn sync_guestbook_avatar(
        &self,
        author_id: &str,
        avatar_url: &str,
    ) -> Result<u64, ServiceError> {
        let trimmed_id = author_id.trim();
        let trimmed_url = avatar_url.trim();
        if trimmed_id.is_empty() || !trimmed_url.starts_with("https://") {
            return Ok(0);
        }
        Ok(self
            .repo
            .sync_guestbook_author_avatar(trimmed_id, trimmed_url)
            .await?)
    }
}
