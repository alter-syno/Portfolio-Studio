use bson::doc;
use chrono::Utc;
use uuid::Uuid;

use crate::community_validator::CommunityValidator;
use crate::models::{GuestbookEntryDoc, ServiceOfferingDoc, PRIMARY_PROFILE_ID};
use crate::security::RlsScope;
use crate::services::portfolio_service::{map_repo_err, PortfolioService, ServiceError};

impl PortfolioService {
    pub async fn list_services(&self, scope: &RlsScope) -> Result<Vec<ServiceOfferingDoc>, ServiceError> {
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
        entry.approved = true;
        entry.created_at = Utc::now();
        self.repo.insert_guestbook_entry(&entry).await?;
        Ok(entry)
    }

    pub async fn update_guestbook_entry(
        &self,
        scope: &RlsScope,
        entry: GuestbookEntryDoc,
    ) -> Result<GuestbookEntryDoc, ServiceError> {
        Self::require_permission(scope, "content", "update")?;
        CommunityValidator::validate_guestbook(&entry).map_err(ServiceError::Validation)?;
        self.repo.upsert_guestbook_entry(&entry).await?;
        Ok(entry)
    }

    pub async fn delete_guestbook_entry(
        &self,
        scope: &RlsScope,
        id: &str,
    ) -> Result<(), ServiceError> {
        Self::require_permission(scope, "content", "delete")?;
        self.repo
            .delete_guestbook_entry(id)
            .await
            .map_err(map_repo_err)
    }
}
