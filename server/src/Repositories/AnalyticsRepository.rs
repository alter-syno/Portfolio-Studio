use bson::{doc, Document};
use futures::TryStreamExt;
use mongodb::{
    options::{FindOptions, IndexOptions},
    Collection, Database, IndexModel,
};

use crate::analytics_models::AnalyticsEventDoc;
use crate::repositories::RepositoryError;

#[derive(Clone)]
pub struct AnalyticsRepository {
    db: Database,
}

impl AnalyticsRepository {
    pub fn new(db: Database) -> Self {
        Self { db }
    }

    pub fn events(&self) -> Collection<AnalyticsEventDoc> {
        self.db.collection("analytics_events")
    }

    async fn create_index(
        col: Collection<AnalyticsEventDoc>,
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
            Self::create_index(self.events(), doc! { "createdAt": -1 }, "idx_analytics_created"),
            Self::create_index(
                self.events(),
                doc! { "pageGroup": 1, "createdAt": -1 },
                "idx_analytics_group_created"
            ),
            Self::create_index(
                self.events(),
                doc! { "path": 1, "createdAt": -1 },
                "idx_analytics_path_created"
            ),
            Self::create_index(
                self.events(),
                doc! { "visitorIp": 1, "createdAt": -1 },
                "idx_analytics_ip_created"
            ),
            Self::create_index(
                self.events(),
                doc! { "visitorHash": 1, "createdAt": -1 },
                "idx_analytics_visitor_created"
            ),
            Self::create_index(
                self.events(),
                doc! { "sessionId": 1, "createdAt": -1 },
                "idx_analytics_session_created"
            ),
        )?;
        Ok(())
    }

    pub async fn insert_event(&self, event: &AnalyticsEventDoc) -> Result<(), RepositoryError> {
        self.events().insert_one(event).await?;
        Ok(())
    }

    pub async fn find_events(
        &self,
        since_iso: Option<&str>,
        scope: &str,
        limit: i64,
    ) -> Result<Vec<AnalyticsEventDoc>, RepositoryError> {
        let mut filter = Document::new();
        if let Some(since) = since_iso {
            filter.insert("createdAt", doc! { "$gte": since });
        }
        if scope == "public" || scope == "admin" {
            filter.insert("pageGroup", scope);
        }

        let opts = FindOptions::builder()
            .sort(doc! { "createdAt": -1 })
            .limit(limit.clamp(1, 10_000))
            .build();

        let cursor = self.events().find(filter).with_options(opts).await?;
        let items: Vec<AnalyticsEventDoc> = cursor.try_collect().await?;
        Ok(items)
    }
}
