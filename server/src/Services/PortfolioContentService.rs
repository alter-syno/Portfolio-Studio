use bson::doc;
use chrono::Utc;
use uuid::Uuid;

use crate::models::{
    ArticleDoc, AuditLogDoc, ComparisonRowDoc, ContactMessageDoc, ContentItemDoc, StudyTrackDoc,
    PRIMARY_PROFILE_ID,
};
use crate::security::RlsScope;
use crate::services::portfolio_service::{map_repo_err, PortfolioService, ServiceError};
use crate::validators::PortfolioValidator;

impl PortfolioService {
    pub async fn list_content_items(&self) -> Result<Vec<ContentItemDoc>, ServiceError> {
        Ok(self.repo.list_sorted(self.repo.content_items(), doc! {}).await?)
    }

    pub async fn save_content_item(
        &self,
        scope: &RlsScope,
        mut item: ContentItemDoc,
        is_update: bool,
    ) -> Result<ContentItemDoc, ServiceError> {
        let admin_id =
            Self::require_permission(scope, "content", if is_update { "update" } else { "create" })?;
        PortfolioValidator::validate_content_item(&item).map_err(ServiceError::Validation)?;
        if item.id.trim().is_empty() {
            item.id = format!("cnt-{}", Uuid::new_v4());
        }
        item.profile_id = PRIMARY_PROFILE_ID.to_string();
        item.owner_admin_id = admin_id;
        item.updated_at = Utc::now();
        self.repo
            .upsert_by_id(&self.repo.content_items(), &item.id, &item)
            .await?;
        self.cache.invalidate().await;
        Ok(item)
    }

    pub async fn delete_content_item(
        &self,
        scope: &RlsScope,
        id: &str,
    ) -> Result<(), ServiceError> {
        Self::require_permission(scope, "content", "delete")?;
        self.repo
            .delete_by_id(&self.repo.content_items(), id)
            .await
            .map_err(map_repo_err)
    }

    pub async fn list_articles(&self, scope: &RlsScope) -> Result<Vec<ArticleDoc>, ServiceError> {
        let filter = if matches!(scope, RlsScope::PublicRead) {
            doc! { "published": true }
        } else {
            doc! {}
        };
        Ok(self.repo.list_sorted(self.repo.articles(), filter).await?)
    }

    pub async fn get_article_by_slug(
        &self,
        scope: &RlsScope,
        slug: &str,
    ) -> Result<ArticleDoc, ServiceError> {
        let only_published = matches!(scope, RlsScope::PublicRead);
        self.repo
            .get_article_by_slug(slug, only_published)
            .await?
            .ok_or(ServiceError::NotFound)
    }

    pub async fn save_article(
        &self,
        scope: &RlsScope,
        mut item: ArticleDoc,
        is_update: bool,
    ) -> Result<ArticleDoc, ServiceError> {
        let admin_id =
            Self::require_permission(scope, "articles", if is_update { "update" } else { "create" })?;
        PortfolioValidator::validate_article(&item).map_err(ServiceError::Validation)?;
        if item.id.trim().is_empty() {
            item.id = format!("art-{}", Uuid::new_v4());
        }
        item.profile_id = PRIMARY_PROFILE_ID.to_string();
        item.owner_admin_id = admin_id;
        item.updated_at = Utc::now();
        self.repo
            .upsert_by_id(&self.repo.articles(), &item.id, &item)
            .await?;
        self.cache.invalidate().await;
        Ok(item)
    }

    pub async fn delete_article(&self, scope: &RlsScope, id: &str) -> Result<(), ServiceError> {
        Self::require_permission(scope, "articles", "delete")?;
        self.repo
            .delete_by_id(&self.repo.articles(), id)
            .await
            .map_err(map_repo_err)
    }

    pub async fn list_study_tracks(&self) -> Result<Vec<StudyTrackDoc>, ServiceError> {
        Ok(self.repo.list_sorted(self.repo.study_tracks(), doc! {}).await?)
    }

    pub async fn save_study_track(
        &self,
        scope: &RlsScope,
        mut item: StudyTrackDoc,
        is_update: bool,
    ) -> Result<StudyTrackDoc, ServiceError> {
        let admin_id = Self::require_permission(
            scope,
            "study_tracks",
            if is_update { "update" } else { "create" },
        )?;
        PortfolioValidator::validate_study_track(&item).map_err(ServiceError::Validation)?;
        if item.id.trim().is_empty() {
            item.id = format!("track-{}", Uuid::new_v4());
        }
        item.profile_id = PRIMARY_PROFILE_ID.to_string();
        item.owner_admin_id = admin_id;
        item.updated_at = Utc::now();
        self.repo
            .upsert_by_id(&self.repo.study_tracks(), &item.id, &item)
            .await?;
        self.cache.invalidate().await;
        Ok(item)
    }

    pub async fn delete_study_track(
        &self,
        scope: &RlsScope,
        id: &str,
    ) -> Result<(), ServiceError> {
        Self::require_permission(scope, "study_tracks", "delete")?;
        self.repo
            .delete_by_id(&self.repo.study_tracks(), id)
            .await
            .map_err(map_repo_err)
    }

    pub async fn list_comparison_rows(&self) -> Result<Vec<ComparisonRowDoc>, ServiceError> {
        Ok(self
            .repo
            .list_sorted(self.repo.comparison_rows(), doc! {})
            .await?)
    }

    pub async fn save_comparison_row(
        &self,
        scope: &RlsScope,
        mut item: ComparisonRowDoc,
        is_update: bool,
    ) -> Result<ComparisonRowDoc, ServiceError> {
        let admin_id = Self::require_permission(
            scope,
            "comparison_rows",
            if is_update { "update" } else { "create" },
        )?;
        PortfolioValidator::validate_comparison_row(&item).map_err(ServiceError::Validation)?;
        if item.id.trim().is_empty() {
            item.id = format!("cmp-{}", Uuid::new_v4());
        }
        item.profile_id = PRIMARY_PROFILE_ID.to_string();
        item.owner_admin_id = admin_id;
        item.updated_at = Utc::now();
        self.repo
            .upsert_by_id(&self.repo.comparison_rows(), &item.id, &item)
            .await?;
        self.cache.invalidate().await;
        Ok(item)
    }

    pub async fn delete_comparison_row(
        &self,
        scope: &RlsScope,
        id: &str,
    ) -> Result<(), ServiceError> {
        Self::require_permission(scope, "comparison_rows", "delete")?;
        self.repo
            .delete_by_id(&self.repo.comparison_rows(), id)
            .await
            .map_err(map_repo_err)
    }

    pub async fn record_audit_log(
        &self,
        scope: &RlsScope,
        mut entry: AuditLogDoc,
    ) -> Result<AuditLogDoc, ServiceError> {
        let admin_id = match scope {
            RlsScope::Admin { admin_id, .. } => admin_id.clone(),
            RlsScope::PublicRead => {
                return Err(ServiceError::Forbidden("audit_logs".into(), "create".into()))
            }
        };
        if entry.id.trim().is_empty() {
            entry.id = format!("aud-{}", Uuid::new_v4());
        }
        entry.admin_id = admin_id;
        entry.created_at = Utc::now();
        self.repo.insert_audit_log(&entry).await?;
        Ok(entry)
    }

    pub async fn list_audit_logs(&self, scope: &RlsScope) -> Result<Vec<AuditLogDoc>, ServiceError> {
        Self::require_permission(scope, "admins", "read")?;
        Ok(self.repo.list_audit_logs(100).await?)
    }

    pub async fn create_contact_message(
        &self,
        mut msg: ContactMessageDoc,
    ) -> Result<ContactMessageDoc, ServiceError> {
        PortfolioValidator::validate_contact_message(&msg).map_err(ServiceError::Validation)?;
        msg.id = format!("msg-{}", Uuid::new_v4());
        msg.status = "new".to_string();
        msg.created_at = Utc::now();
        self.repo.insert_contact_message(&msg).await?;
        Ok(msg)
    }

    pub async fn list_contact_messages(
        &self,
        scope: &RlsScope,
    ) -> Result<Vec<ContactMessageDoc>, ServiceError> {
        Self::require_permission(scope, "profile", "read")?;
        Ok(self.repo.list_contact_messages(100).await?)
    }

    pub async fn delete_contact_message(
        &self,
        scope: &RlsScope,
        id: &str,
    ) -> Result<(), ServiceError> {
        Self::require_permission(scope, "profile", "delete")?;
        self.repo
            .delete_contact_message(id)
            .await
            .map_err(map_repo_err)
    }
}
