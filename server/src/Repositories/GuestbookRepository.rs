use bson::doc;
use futures::TryStreamExt;
use mongodb::{
    options::{FindOptions, ReplaceOptions},
    Collection,
};

use crate::models::{GuestbookEntryDoc, GuestbookProfileDoc};
use crate::repositories::{PortfolioRepository, RepositoryError};

impl PortfolioRepository {
    pub fn guestbook_profiles(&self) -> Collection<GuestbookProfileDoc> {
        self.db.collection("guestbook_profiles")
    }

    pub async fn get_guestbook_profile_by_author(
        &self,
        author_id: &str,
    ) -> Result<Option<GuestbookProfileDoc>, RepositoryError> {
        Ok(self
            .guestbook_profiles()
            .find_one(doc! { "authorId": author_id })
            .await?)
    }

    pub async fn find_guestbook_profile_by_username_lower(
        &self,
        username_lower: &str,
    ) -> Result<Option<GuestbookProfileDoc>, RepositoryError> {
        Ok(self
            .guestbook_profiles()
            .find_one(doc! { "usernameLower": username_lower })
            .await?)
    }

    pub async fn upsert_guestbook_profile(
        &self,
        profile: &GuestbookProfileDoc,
    ) -> Result<(), RepositoryError> {
        self.guestbook_profiles()
            .replace_one(doc! { "authorId": &profile.author_id }, profile)
            .with_options(ReplaceOptions::builder().upsert(true).build())
            .await?;
        Ok(())
    }

    pub async fn sync_guestbook_author_profile(
        &self,
        author_id: &str,
        handle: &str,
        website: Option<&str>,
        avatar_url: Option<&str>,
    ) -> Result<u64, RepositoryError> {
        let mut set_doc = doc! { "handle": handle };
        match website {
            Some(site) if !site.trim().is_empty() => {
                set_doc.insert("website", site.trim());
            }
            _ => {
                set_doc.insert("website", bson::Bson::Null);
            }
        }
        if let Some(avatar) = avatar_url {
            if avatar.trim().starts_with("https://") {
                set_doc.insert("authorAvatar", avatar.trim());
            }
        }
        let res = self
            .guestbook_entries()
            .update_many(doc! { "authorId": author_id }, doc! { "$set": set_doc })
            .await?;
        Ok(res.modified_count)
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
