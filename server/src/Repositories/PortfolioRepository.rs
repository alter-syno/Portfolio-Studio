use bson::{doc, Document};
use futures::TryStreamExt;
use mongodb::{
    options::{FindOptions, IndexOptions, ReplaceOptions},
    Collection, Database, IndexModel,
};
use serde::{de::DeserializeOwned, Serialize};
use thiserror::Error;

use crate::models::{
    ArticleDoc, AuditLogDoc, ComparisonRowDoc, ContactMessageDoc, ContentItemDoc, EducationDoc,
    ExperienceDoc, GuestbookEntryDoc, HeroPhotoDoc, ProjectDoc, ServiceOfferingDoc, SiteProfileDoc,
    SocialLinkDoc, StudyTrackDoc, TechStackDoc, PRIMARY_PROFILE_ID,
};

#[derive(Debug, Error)]
pub enum RepositoryError {
    #[error("MongoDB error: {0}")]
    Mongo(#[from] mongodb::error::Error),
    #[error("BSON serialization error: {0}")]
    Bson(#[from] bson::ser::Error),
    #[error("Record not found")]
    NotFound,
}

#[derive(Clone)]
pub struct PortfolioRepository {
    db: Database,
}

impl PortfolioRepository {
    pub fn new(db: Database) -> Self {
        Self { db }
    }

    pub fn profiles(&self) -> Collection<SiteProfileDoc> {
        self.db.collection("profiles")
    }
    pub fn hero_photos(&self) -> Collection<HeroPhotoDoc> {
        self.db.collection("hero_photos")
    }
    pub fn socials(&self) -> Collection<SocialLinkDoc> {
        self.db.collection("socials")
    }
    pub fn experiences(&self) -> Collection<ExperienceDoc> {
        self.db.collection("experiences")
    }
    pub fn education(&self) -> Collection<EducationDoc> {
        self.db.collection("education")
    }
    pub fn tech_stack(&self) -> Collection<TechStackDoc> {
        self.db.collection("tech_stack")
    }
    pub fn projects(&self) -> Collection<ProjectDoc> {
        self.db.collection("projects")
    }
    pub fn content_items(&self) -> Collection<ContentItemDoc> {
        self.db.collection("content_items")
    }
    pub fn articles(&self) -> Collection<ArticleDoc> {
        self.db.collection("articles")
    }
    pub fn study_tracks(&self) -> Collection<StudyTrackDoc> {
        self.db.collection("study_tracks")
    }
    pub fn comparison_rows(&self) -> Collection<ComparisonRowDoc> {
        self.db.collection("comparison_rows")
    }
    pub fn audit_logs(&self) -> Collection<AuditLogDoc> {
        self.db.collection("audit_logs")
    }
    pub fn contact_messages(&self) -> Collection<ContactMessageDoc> {
        self.db.collection("contact_messages")
    }
    pub fn services(&self) -> Collection<ServiceOfferingDoc> {
        self.db.collection("services")
    }
    pub fn guestbook_entries(&self) -> Collection<GuestbookEntryDoc> {
        self.db.collection("guestbook_entries")
    }

    async fn create_unique_index<T: Send + Sync>(
        col: Collection<T>,
        keys: Document,
        name: &str,
    ) -> Result<(), RepositoryError> {
        let model = IndexModel::builder()
            .keys(keys)
            .options(
                IndexOptions::builder()
                    .unique(true)
                    .name(name.to_string())
                    .build(),
            )
            .build();
        col.create_index(model).await?;
        Ok(())
    }

    async fn create_sort_index<T: Send + Sync>(
        col: Collection<T>,
        keys: Document,
        name: &str,
    ) -> Result<(), RepositoryError> {
        let model = IndexModel::builder()
            .keys(keys)
            .options(IndexOptions::builder().name(name.to_string()).build())
            .build();
        col.create_index(model).await?;
        Ok(())
    }

    pub async fn ensure_indexes(&self) -> Result<(), RepositoryError> {
        tokio::try_join!(
            Self::create_unique_index(self.profiles(), doc! { "id": 1 }, "idx_profiles_id"),
            Self::create_unique_index(self.hero_photos(), doc! { "slot": 1 }, "idx_hero_slot"),
            Self::create_sort_index(self.hero_photos(), doc! { "profileId": 1, "sortOrder": 1 }, "idx_hero_profile_sort"),
            Self::create_unique_index(self.socials(), doc! { "id": 1 }, "idx_socials_id"),
            Self::create_sort_index(self.socials(), doc! { "profileId": 1, "sortOrder": 1 }, "idx_socials_profile_sort"),
            Self::create_unique_index(self.experiences(), doc! { "id": 1 }, "idx_exp_id"),
            Self::create_sort_index(self.experiences(), doc! { "profileId": 1, "sortOrder": 1 }, "idx_exp_profile_sort"),
            Self::create_unique_index(self.education(), doc! { "id": 1 }, "idx_edu_id"),
            Self::create_sort_index(self.education(), doc! { "profileId": 1, "sortOrder": 1 }, "idx_edu_profile_sort"),
            Self::create_unique_index(self.tech_stack(), doc! { "id": 1 }, "idx_tech_id"),
            Self::create_sort_index(self.tech_stack(), doc! { "profileId": 1, "group": 1, "sortOrder": 1 }, "idx_tech_group_sort"),
            Self::create_unique_index(self.projects(), doc! { "id": 1 }, "idx_projects_id"),
            Self::create_sort_index(self.projects(), doc! { "profileId": 1, "featured": -1, "sortOrder": 1 }, "idx_projects_featured_sort"),
            Self::create_unique_index(self.content_items(), doc! { "id": 1 }, "idx_content_id"),
            Self::create_sort_index(self.content_items(), doc! { "profileId": 1, "kind": 1, "sortOrder": 1 }, "idx_content_kind_sort"),
            Self::create_unique_index(self.articles(), doc! { "slug": 1 }, "idx_articles_slug"),
            Self::create_unique_index(self.articles(), doc! { "id": 1 }, "idx_articles_id"),
            Self::create_sort_index(self.articles(), doc! { "profileId": 1, "published": 1, "sortOrder": 1 }, "idx_articles_pub_sort"),
            Self::create_unique_index(self.study_tracks(), doc! { "id": 1 }, "idx_tracks_id"),
            Self::create_sort_index(self.study_tracks(), doc! { "profileId": 1, "sortOrder": 1 }, "idx_tracks_sort"),
            Self::create_unique_index(self.comparison_rows(), doc! { "id": 1 }, "idx_cmp_id"),
            Self::create_sort_index(self.comparison_rows(), doc! { "profileId": 1, "sortOrder": 1 }, "idx_cmp_sort"),
            Self::create_sort_index(self.audit_logs(), doc! { "createdAt": -1, "resource": 1 }, "idx_audit_created_res"),
            Self::create_sort_index(self.contact_messages(), doc! { "createdAt": -1, "status": 1 }, "idx_contact_created_status"),
            Self::create_unique_index(self.services(), doc! { "id": 1 }, "idx_services_id"),
            Self::create_sort_index(self.services(), doc! { "profileId": 1, "active": 1, "sortOrder": 1 }, "idx_services_active_sort"),
            Self::create_unique_index(self.guestbook_entries(), doc! { "id": 1 }, "idx_guestbook_id"),
            Self::create_sort_index(self.guestbook_entries(), doc! { "approved": 1, "createdAt": -1 }, "idx_guestbook_approved_created"),
        )?;

        Ok(())
    }

    pub async fn get_profile(&self) -> Result<Option<SiteProfileDoc>, RepositoryError> {
        Ok(self
            .profiles()
            .find_one(doc! { "id": PRIMARY_PROFILE_ID })
            .await?)
    }

    pub async fn upsert_profile(&self, doc_val: &SiteProfileDoc) -> Result<(), RepositoryError> {
        self.profiles()
            .replace_one(doc! { "id": &doc_val.id }, doc_val)
            .with_options(ReplaceOptions::builder().upsert(true).build())
            .await?;
        Ok(())
    }

    pub async fn list_sorted<T>(&self, col: Collection<T>, extra_filter: Document) -> Result<Vec<T>, RepositoryError>
    where
        T: DeserializeOwned + Send + Sync + Unpin,
    {
        let mut filter = doc! { "profileId": PRIMARY_PROFILE_ID };
        for (k, v) in extra_filter {
            filter.insert(k, v);
        }
        let opts = FindOptions::builder().sort(doc! { "sortOrder": 1 }).build();
        let cursor = col.find(filter).with_options(opts).await?;
        let items: Vec<T> = cursor.try_collect().await?;
        Ok(items)
    }

    pub async fn upsert_by_id<T>(
        &self,
        col: &Collection<T>,
        id: &str,
        item: &T,
    ) -> Result<(), RepositoryError>
    where
        T: Serialize + Send + Sync,
    {
        col.replace_one(doc! { "id": id, "profileId": PRIMARY_PROFILE_ID }, item)
            .with_options(ReplaceOptions::builder().upsert(true).build())
            .await?;
        Ok(())
    }

    pub async fn delete_by_id<T>(&self, col: &Collection<T>, id: &str) -> Result<(), RepositoryError>
    where
        T: Send + Sync,
    {
        let res = col
            .delete_one(doc! { "id": id, "profileId": PRIMARY_PROFILE_ID })
            .await?;
        if res.deleted_count == 0 {
            return Err(RepositoryError::NotFound);
        }
        Ok(())
    }

    pub async fn get_article_by_slug(&self, slug: &str, only_published: bool) -> Result<Option<ArticleDoc>, RepositoryError> {
        let mut filter = doc! { "slug": slug, "profileId": PRIMARY_PROFILE_ID };
        if only_published {
            filter.insert("published", true);
        }
        Ok(self.articles().find_one(filter).await?)
    }

    pub async fn insert_audit_log(&self, entry: &AuditLogDoc) -> Result<(), RepositoryError> {
        self.audit_logs().insert_one(entry).await?;
        Ok(())
    }

    pub async fn list_audit_logs(&self, limit: i64) -> Result<Vec<AuditLogDoc>, RepositoryError> {
        let opts = FindOptions::builder()
            .sort(doc! { "createdAt": -1 })
            .limit(limit.clamp(1, 200))
            .build();
        let cursor = self.audit_logs().find(doc! {}).with_options(opts).await?;
        let items: Vec<AuditLogDoc> = cursor.try_collect().await?;
        Ok(items)
    }

    pub async fn insert_contact_message(&self, msg: &ContactMessageDoc) -> Result<(), RepositoryError> {
        self.contact_messages().insert_one(msg).await?;
        Ok(())
    }

    pub async fn list_contact_messages(&self, limit: i64) -> Result<Vec<ContactMessageDoc>, RepositoryError> {
        let opts = FindOptions::builder()
            .sort(doc! { "createdAt": -1 })
            .limit(limit.clamp(1, 200))
            .build();
        let cursor = self.contact_messages().find(doc! {}).with_options(opts).await?;
        let items: Vec<ContactMessageDoc> = cursor.try_collect().await?;
        Ok(items)
    }

    pub async fn delete_contact_message(&self, id: &str) -> Result<(), RepositoryError> {
        let res = self.contact_messages().delete_one(doc! { "id": id }).await?;
        if res.deleted_count == 0 {
            return Err(RepositoryError::NotFound);
        }
        Ok(())
    }

    pub async fn insert_guestbook_entry(
        &self,
        entry: &GuestbookEntryDoc,
    ) -> Result<(), RepositoryError> {
        self.guestbook_entries().insert_one(entry).await?;
        Ok(())
    }

    pub async fn upsert_guestbook_entry(
        &self,
        entry: &GuestbookEntryDoc,
    ) -> Result<(), RepositoryError> {
        self.guestbook_entries()
            .replace_one(doc! { "id": &entry.id }, entry)
            .with_options(ReplaceOptions::builder().upsert(true).build())
            .await?;
        Ok(())
    }

    pub async fn list_guestbook_entries(
        &self,
        only_approved: bool,
        limit: i64,
    ) -> Result<Vec<GuestbookEntryDoc>, RepositoryError> {
        let filter = if only_approved {
            doc! { "approved": true }
        } else {
            doc! {}
        };
        let opts = FindOptions::builder()
            .sort(doc! { "createdAt": -1 })
            .limit(limit.clamp(1, 200))
            .build();
        let cursor = self.guestbook_entries().find(filter).with_options(opts).await?;
        let items: Vec<GuestbookEntryDoc> = cursor.try_collect().await?;
        Ok(items)
    }

    pub async fn delete_guestbook_entry(&self, id: &str) -> Result<(), RepositoryError> {
        let res = self
            .guestbook_entries()
            .delete_one(doc! { "id": id })
            .await?;
        if res.deleted_count == 0 {
            return Err(RepositoryError::NotFound);
        }
        Ok(())
    }
}
