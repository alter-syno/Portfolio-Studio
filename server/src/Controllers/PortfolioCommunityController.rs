use axum::{
    extract::{Extension, Path, Query, State},
    response::Response,
    Json,
};
use serde::Deserialize;
use serde_json::json;

use crate::controllers::response_helpers::{created_json, ok_json, AppState};
use crate::models::{GuestbookEntryDoc, ServiceOfferingDoc};
use crate::security::RlsScope;
use crate::services::ServiceError;

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DeleteGuestbookQuery {
    pub author_id: Option<String>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ReactGuestbookBody {
    pub author_id: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SyncGuestbookAvatarBody {
    pub author_id: String,
    pub avatar_url: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EnsureGuestbookProfileBody {
    pub author_id: String,
    pub name: String,
    pub preferred_handle: Option<String>,
    pub website: Option<String>,
    pub avatar_url: Option<String>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateGuestbookProfileBody {
    pub author_id: String,
    pub username: String,
    pub website: Option<String>,
    pub avatar_url: Option<String>,
}

pub struct PortfolioCommunityController;

impl PortfolioCommunityController {
    pub async fn list_services(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
    ) -> Result<Response, ServiceError> {
        Ok(ok_json(state.service.list_services(&scope).await?))
    }

    pub async fn create_service(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Json(payload): Json<ServiceOfferingDoc>,
    ) -> Result<Response, ServiceError> {
        Ok(created_json(
            state.service.save_service(&scope, payload, false).await?,
        ))
    }

    pub async fn update_service(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Path(id): Path<String>,
        Json(mut payload): Json<ServiceOfferingDoc>,
    ) -> Result<Response, ServiceError> {
        payload.id = id;
        Ok(ok_json(
            state.service.save_service(&scope, payload, true).await?,
        ))
    }

    pub async fn delete_service(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Path(id): Path<String>,
    ) -> Result<Response, ServiceError> {
        state.service.delete_service(&scope, &id).await?;
        Ok(ok_json(json!({ "deleted": id })))
    }

    pub async fn list_guestbook(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
    ) -> Result<Response, ServiceError> {
        Ok(ok_json(state.service.list_guestbook(&scope).await?))
    }

    pub async fn create_guestbook_entry(
        State(state): State<AppState>,
        Json(payload): Json<GuestbookEntryDoc>,
    ) -> Result<Response, ServiceError> {
        Ok(created_json(
            state.service.create_guestbook_entry(payload).await?,
        ))
    }

    pub async fn update_guestbook_entry(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Path(id): Path<String>,
        Json(mut payload): Json<GuestbookEntryDoc>,
    ) -> Result<Response, ServiceError> {
        payload.id = id;
        Ok(ok_json(
            state.service.update_guestbook_entry(&scope, payload).await?,
        ))
    }

    pub async fn delete_guestbook_entry(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Path(id): Path<String>,
        Query(query): Query<DeleteGuestbookQuery>,
    ) -> Result<Response, ServiceError> {
        state
            .service
            .delete_guestbook_entry(&scope, &id, query.author_id.as_deref())
            .await?;
        Ok(ok_json(json!({ "deleted": id })))
    }

    pub async fn react_guestbook_entry(
        State(state): State<AppState>,
        Path(id): Path<String>,
        Json(payload): Json<ReactGuestbookBody>,
    ) -> Result<Response, ServiceError> {
        Ok(ok_json(
            state
                .service
                .toggle_guestbook_reaction(&id, &payload.author_id)
                .await?,
        ))
    }

    pub async fn sync_guestbook_avatar(
        State(state): State<AppState>,
        Json(payload): Json<SyncGuestbookAvatarBody>,
    ) -> Result<Response, ServiceError> {
        let updated = state
            .service
            .sync_guestbook_avatar(&payload.author_id, &payload.avatar_url)
            .await?;
        Ok(ok_json(json!({ "updated": updated })))
    }

    pub async fn ensure_guestbook_profile(
        State(state): State<AppState>,
        Json(payload): Json<EnsureGuestbookProfileBody>,
    ) -> Result<Response, ServiceError> {
        Ok(ok_json(
            state
                .service
                .ensure_guestbook_profile(
                    &payload.author_id,
                    &payload.name,
                    payload.preferred_handle.as_deref(),
                    payload.website.as_deref(),
                    payload.avatar_url.as_deref(),
                )
                .await?,
        ))
    }

    pub async fn update_guestbook_profile(
        State(state): State<AppState>,
        Json(payload): Json<UpdateGuestbookProfileBody>,
    ) -> Result<Response, ServiceError> {
        Ok(ok_json(
            state
                .service
                .update_guestbook_profile(
                    &payload.author_id,
                    &payload.username,
                    payload.website,
                    payload.avatar_url,
                )
                .await?,
        ))
    }
}
