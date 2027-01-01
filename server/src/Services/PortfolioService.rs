use std::sync::Arc;

use bson::doc;
use chrono::Utc;
use thiserror::Error;
use uuid::Uuid;

use crate::cache::BundleCache;

use crate::models::{
    EducationDoc, ExperienceDoc, HeroPhotoDoc, PortfolioBundleResponse, ProjectDoc, SiteProfileDoc,
    SocialLinkDoc, TechStackDoc, PRIMARY_PROFILE_ID,
};
use crate::repositories::{PortfolioRepository, RepositoryError};
use crate::security::RlsScope;
use crate::validators::{PortfolioValidator, ValidationErrors};

#[derive(Debug, Error)]
pub enum ServiceError {
    #[error("Forbidden: insufficient role or permission for {0}:{1}")]
    Forbidden(String, String),
    #[error("Validation failed")]
    Validation(ValidationErrors),
    #[error("Resource not found")]
    NotFound,
    #[error("Database error: {0}")]
    Repository(#[from] RepositoryError),
}

#[derive(Clone)]
pub struct PortfolioService {
    pub(crate) repo: PortfolioRepository,
    pub(crate) cache: Arc<BundleCache>,
}

impl PortfolioService {
    pub fn new(repo: PortfolioRepository) -> Self {
        Self {
            repo,
            cache: Arc::new(BundleCache::new()),
        }
    }

    pub(crate) fn require_permission(
        scope: &RlsScope,
        resource: &str,
        action: &str,
    ) -> Result<String, ServiceError> {
        if !scope.can(resource, action) {
            return Err(ServiceError::Forbidden(
                resource.to_string(),
                action.to_string(),
            ));
        }
        Ok(scope
            .admin_id()
            .unwrap_or("system")
            .to_string())
    }

    pub async fn get_full_bundle(
        &self,
        scope: &RlsScope,
    ) -> Result<PortfolioBundleResponse, ServiceError> {
        let only_published = matches!(scope, RlsScope::PublicRead);
        if only_published {
            if let Some(cached) = self.cache.get_public().await {
                return Ok(cached);
            }
        }
        let article_filter = if only_published {
            doc! { "published": true }
        } else {
            doc! {}
        };

        let service_filter = if only_published {
            doc! { "active": true }
        } else {
            doc! {}
        };

        let (
            profile,
            hero_photos,
            socials,
            experiences,
            education,
            tech_stack,
            projects,
            content_items,
            articles,
            study_tracks,
            comparison_rows,
            services,
        ) = tokio::try_join!(
            self.repo.get_profile(),
            self.repo.list_sorted(self.repo.hero_photos(), doc! {}),
            self.repo.list_sorted(self.repo.socials(), doc! {}),
            self.repo.list_sorted(self.repo.experiences(), doc! {}),
            self.repo.list_sorted(self.repo.education(), doc! {}),
            self.repo.list_sorted(self.repo.tech_stack(), doc! {}),
            self.repo.list_sorted(self.repo.projects(), doc! {}),
            self.repo.list_sorted(self.repo.content_items(), doc! {}),
            self.repo.list_sorted(self.repo.articles(), article_filter),
            self.repo.list_sorted(self.repo.study_tracks(), doc! {}),
            self.repo.list_sorted(self.repo.comparison_rows(), doc! {}),
            self.repo.list_sorted(self.repo.services(), service_filter),
        )?;

        let bundle = PortfolioBundleResponse {
            profile,
            hero_photos,
            socials,
            experiences,
            education,
            tech_stack,
            projects,
            content_items,
            articles,
            study_tracks,
            comparison_rows,
            services,
        };
        if only_published {
            self.cache.set_public(bundle.clone()).await;
        }
        Ok(bundle)
    }

    pub async fn get_profile(&self) -> Result<Option<SiteProfileDoc>, ServiceError> {
        Ok(self.repo.get_profile().await?)
    }

    pub async fn save_profile(
        &self,
        scope: &RlsScope,
        mut doc_val: SiteProfileDoc,
    ) -> Result<SiteProfileDoc, ServiceError> {
        let admin_id = Self::require_permission(scope, "profile", "update")?;
        PortfolioValidator::validate_profile(&doc_val).map_err(ServiceError::Validation)?;
        doc_val.id = PRIMARY_PROFILE_ID.to_string();
        if doc_val.owner_admin_id.is_empty() {
            doc_val.owner_admin_id = admin_id.clone();
        }
        doc_val.updated_by_admin_id = Some(admin_id);
        doc_val.updated_at = Utc::now();
        self.repo.upsert_profile(&doc_val).await?;
        self.cache.invalidate().await;
        Ok(doc_val)
    }

    pub async fn list_hero_photos(&self) -> Result<Vec<HeroPhotoDoc>, ServiceError> {
        Ok(self.repo.list_sorted(self.repo.hero_photos(), doc! {}).await?)
    }
    pub async fn save_hero_photo(&self, scope: &RlsScope, mut item: HeroPhotoDoc, is_update: bool) -> Result<HeroPhotoDoc, ServiceError> {
        let admin_id = Self::require_permission(scope, "hero_photos", if is_update { "update" } else { "create" })?;
        PortfolioValidator::validate_hero_photo(&item).map_err(ServiceError::Validation)?;
        if item.id.trim().is_empty() { item.id = item.slot.clone(); }
        item.profile_id = PRIMARY_PROFILE_ID.to_string();
        item.owner_admin_id = admin_id;
        item.updated_at = Utc::now();
        self.repo.upsert_by_id(&self.repo.hero_photos(), &item.id, &item).await?;
        self.cache.invalidate().await;
        Ok(item)
    }
    pub async fn delete_hero_photo(&self, scope: &RlsScope, id: &str) -> Result<(), ServiceError> {
        Self::require_permission(scope, "hero_photos", "delete")?;
        self.repo.delete_by_id(&self.repo.hero_photos(), id).await.map_err(map_repo_err)
    }

    pub async fn list_socials(&self) -> Result<Vec<SocialLinkDoc>, ServiceError> {
        Ok(self.repo.list_sorted(self.repo.socials(), doc! {}).await?)
    }
    pub async fn save_social(&self, scope: &RlsScope, mut item: SocialLinkDoc, is_update: bool) -> Result<SocialLinkDoc, ServiceError> {
        let admin_id = Self::require_permission(scope, "socials", if is_update { "update" } else { "create" })?;
        PortfolioValidator::validate_social(&item).map_err(ServiceError::Validation)?;
        if item.id.trim().is_empty() { item.id = format!("soc-{}", Uuid::new_v4()); }
        item.profile_id = PRIMARY_PROFILE_ID.to_string();
        item.owner_admin_id = admin_id;
        item.updated_at = Utc::now();
        self.repo.upsert_by_id(&self.repo.socials(), &item.id, &item).await?;
        self.cache.invalidate().await;
        Ok(item)
    }
    pub async fn delete_social(&self, scope: &RlsScope, id: &str) -> Result<(), ServiceError> {
        Self::require_permission(scope, "socials", "delete")?;
        self.repo.delete_by_id(&self.repo.socials(), id).await.map_err(map_repo_err)
    }

    pub async fn list_experiences(&self) -> Result<Vec<ExperienceDoc>, ServiceError> {
        Ok(self.repo.list_sorted(self.repo.experiences(), doc! {}).await?)
    }
    pub async fn save_experience(&self, scope: &RlsScope, mut item: ExperienceDoc, is_update: bool) -> Result<ExperienceDoc, ServiceError> {
        let admin_id = Self::require_permission(scope, "experiences", if is_update { "update" } else { "create" })?;
        PortfolioValidator::validate_experience(&item).map_err(ServiceError::Validation)?;
        if item.id.trim().is_empty() { item.id = format!("exp-{}", Uuid::new_v4()); }
        item.profile_id = PRIMARY_PROFILE_ID.to_string();
        item.owner_admin_id = admin_id;
        item.updated_at = Utc::now();
        self.repo.upsert_by_id(&self.repo.experiences(), &item.id, &item).await?;
        self.cache.invalidate().await;
        Ok(item)
    }
    pub async fn delete_experience(&self, scope: &RlsScope, id: &str) -> Result<(), ServiceError> {
        Self::require_permission(scope, "experiences", "delete")?;
        self.repo.delete_by_id(&self.repo.experiences(), id).await.map_err(map_repo_err)
    }

    pub async fn list_education(&self) -> Result<Vec<EducationDoc>, ServiceError> {
        Ok(self.repo.list_sorted(self.repo.education(), doc! {}).await?)
    }
    pub async fn save_education(&self, scope: &RlsScope, mut item: EducationDoc, is_update: bool) -> Result<EducationDoc, ServiceError> {
        let admin_id = Self::require_permission(scope, "education", if is_update { "update" } else { "create" })?;
        PortfolioValidator::validate_education(&item).map_err(ServiceError::Validation)?;
        if item.id.trim().is_empty() { item.id = format!("edu-{}", Uuid::new_v4()); }
        item.profile_id = PRIMARY_PROFILE_ID.to_string();
        item.owner_admin_id = admin_id;
        item.updated_at = Utc::now();
        self.repo.upsert_by_id(&self.repo.education(), &item.id, &item).await?;
        self.cache.invalidate().await;
        Ok(item)
    }
    pub async fn delete_education(&self, scope: &RlsScope, id: &str) -> Result<(), ServiceError> {
        Self::require_permission(scope, "education", "delete")?;
        self.repo.delete_by_id(&self.repo.education(), id).await.map_err(map_repo_err)
    }

    pub async fn list_tech_stack(&self) -> Result<Vec<TechStackDoc>, ServiceError> {
        Ok(self.repo.list_sorted(self.repo.tech_stack(), doc! {}).await?)
    }
    pub async fn save_tech_stack(&self, scope: &RlsScope, mut item: TechStackDoc, is_update: bool) -> Result<TechStackDoc, ServiceError> {
        let admin_id = Self::require_permission(scope, "tech_stack", if is_update { "update" } else { "create" })?;
        PortfolioValidator::validate_tech_stack(&item).map_err(ServiceError::Validation)?;
        if item.id.trim().is_empty() { item.id = format!("ts-{}", Uuid::new_v4()); }
        item.profile_id = PRIMARY_PROFILE_ID.to_string();
        item.owner_admin_id = admin_id;
        item.updated_at = Utc::now();
        self.repo.upsert_by_id(&self.repo.tech_stack(), &item.id, &item).await?;
        self.cache.invalidate().await;
        Ok(item)
    }
    pub async fn delete_tech_stack(&self, scope: &RlsScope, id: &str) -> Result<(), ServiceError> {
        Self::require_permission(scope, "tech_stack", "delete")?;
        self.repo.delete_by_id(&self.repo.tech_stack(), id).await.map_err(map_repo_err)
    }

    pub async fn list_projects(&self) -> Result<Vec<ProjectDoc>, ServiceError> {
        Ok(self.repo.list_sorted(self.repo.projects(), doc! {}).await?)
    }
    pub async fn save_project(&self, scope: &RlsScope, mut item: ProjectDoc, is_update: bool) -> Result<ProjectDoc, ServiceError> {
        let admin_id = Self::require_permission(scope, "projects", if is_update { "update" } else { "create" })?;
        PortfolioValidator::validate_project(&item).map_err(ServiceError::Validation)?;
        if item.id.trim().is_empty() { item.id = format!("proj-{}", Uuid::new_v4()); }
        item.profile_id = PRIMARY_PROFILE_ID.to_string();
        item.owner_admin_id = admin_id;
        item.updated_at = Utc::now();
        self.repo.upsert_by_id(&self.repo.projects(), &item.id, &item).await?;
        self.cache.invalidate().await;
        Ok(item)
    }
    pub async fn delete_project(&self, scope: &RlsScope, id: &str) -> Result<(), ServiceError> {
        Self::require_permission(scope, "projects", "delete")?;
        self.repo.delete_by_id(&self.repo.projects(), id).await.map_err(map_repo_err)
    }
}

pub(crate) fn map_repo_err(err: RepositoryError) -> ServiceError {
    match err {
        RepositoryError::NotFound => ServiceError::NotFound,
        other => ServiceError::Repository(other),
    }
}
