use bson::doc;
use futures::TryStreamExt;
use mongodb::options::{FindOptions, ReplaceOptions};

use crate::models::GuestbookEntryDoc;
use crate::repositories::{PortfolioRepository, RepositoryError};

impl PortfolioRepository {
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
            .sort(doc! { "pinned": -1, "createdAt": -1 })
            .limit(limit.clamp(1, 200))
            .build();
        let cursor = self
            .guestbook_entries()
            .find(filter)
            .with_options(opts)
            .await?;
        let items: Vec<GuestbookEntryDoc> = cursor.try_collect().await?;
        Ok(items)
    }

    pub async fn get_guestbook_entry(
        &self,
        id: &str,
    ) -> Result<Option<GuestbookEntryDoc>, RepositoryError> {
        Ok(self.guestbook_entries().find_one(doc! { "id": id }).await?)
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

    pub async fn sync_guestbook_author_avatar(
        &self,
        author_id: &str,
        avatar_url: &str,
    ) -> Result<u64, RepositoryError> {
        let res = self
            .guestbook_entries()
            .update_many(
                doc! { "authorId": author_id },
                doc! { "$set": { "authorAvatar": avatar_url } },
            )
            .await?;
        Ok(res.modified_count)
    }
}
