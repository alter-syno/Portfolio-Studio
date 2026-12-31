use axum::{
    extract::{Extension, Path, State},
    response::Response,
    Json,
};
use serde_json::json;

use crate::controllers::portfolio_controller::PortfolioController;
use crate::controllers::response_helpers::{created_json, ok_json, AppState};
use crate::models::{
    ArticleDoc, AuditLogDoc, ComparisonRowDoc, ContactMessageDoc, ContentItemDoc, StudyTrackDoc,
};
use crate::security::RlsScope;
use crate::services::ServiceError;

impl PortfolioController {
    pub async fn list_content(State(state): State<AppState>) -> Result<Response, ServiceError> {
        Ok(ok_json(state.service.list_content_items().await?))
    }
    pub async fn create_content(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Json(payload): Json<ContentItemDoc>,
    ) -> Result<Response, ServiceError> {
        Ok(created_json(
            state.service.save_content_item(&scope, payload, false).await?,
        ))
    }
    pub async fn update_content(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Path(id): Path<String>,
        Json(mut payload): Json<ContentItemDoc>,
    ) -> Result<Response, ServiceError> {
        payload.id = id;
        Ok(ok_json(
            state.service.save_content_item(&scope, payload, true).await?,
        ))
    }
    pub async fn delete_content(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Path(id): Path<String>,
    ) -> Result<Response, ServiceError> {
        state.service.delete_content_item(&scope, &id).await?;
        Ok(ok_json(json!({ "deleted": id })))
    }

    pub async fn list_articles(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
    ) -> Result<Response, ServiceError> {
        Ok(ok_json(state.service.list_articles(&scope).await?))
    }
    pub async fn get_article_by_slug(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Path(slug): Path<String>,
    ) -> Result<Response, ServiceError> {
        Ok(ok_json(
            state.service.get_article_by_slug(&scope, &slug).await?,
        ))
    }
    pub async fn create_article(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Json(payload): Json<ArticleDoc>,
    ) -> Result<Response, ServiceError> {
        Ok(created_json(
            state.service.save_article(&scope, payload, false).await?,
        ))
    }
    pub async fn update_article(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Path(id): Path<String>,
        Json(mut payload): Json<ArticleDoc>,
    ) -> Result<Response, ServiceError> {
        payload.id = id;
        Ok(ok_json(
            state.service.save_article(&scope, payload, true).await?,
        ))
    }
    pub async fn delete_article(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Path(id): Path<String>,
    ) -> Result<Response, ServiceError> {
        state.service.delete_article(&scope, &id).await?;
        Ok(ok_json(json!({ "deleted": id })))
    }

    pub async fn list_study_tracks(State(state): State<AppState>) -> Result<Response, ServiceError> {
        Ok(ok_json(state.service.list_study_tracks().await?))
    }
    pub async fn create_study_track(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Json(payload): Json<StudyTrackDoc>,
    ) -> Result<Response, ServiceError> {
        Ok(created_json(
            state.service.save_study_track(&scope, payload, false).await?,
        ))
    }
    pub async fn update_study_track(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Path(id): Path<String>,
        Json(mut payload): Json<StudyTrackDoc>,
    ) -> Result<Response, ServiceError> {
        payload.id = id;
        Ok(ok_json(
            state.service.save_study_track(&scope, payload, true).await?,
        ))
    }
    pub async fn delete_study_track(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Path(id): Path<String>,
    ) -> Result<Response, ServiceError> {
        state.service.delete_study_track(&scope, &id).await?;
        Ok(ok_json(json!({ "deleted": id })))
    }

    pub async fn list_comparison_rows(
        State(state): State<AppState>,
    ) -> Result<Response, ServiceError> {
        Ok(ok_json(state.service.list_comparison_rows().await?))
    }
    pub async fn create_comparison_row(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Json(payload): Json<ComparisonRowDoc>,
    ) -> Result<Response, ServiceError> {
        Ok(created_json(
            state.service.save_comparison_row(&scope, payload, false).await?,
        ))
    }
    pub async fn update_comparison_row(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Path(id): Path<String>,
        Json(mut payload): Json<ComparisonRowDoc>,
    ) -> Result<Response, ServiceError> {
        payload.id = id;
        Ok(ok_json(
            state.service.save_comparison_row(&scope, payload, true).await?,
        ))
    }
    pub async fn delete_comparison_row(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Path(id): Path<String>,
    ) -> Result<Response, ServiceError> {
        state.service.delete_comparison_row(&scope, &id).await?;
        Ok(ok_json(json!({ "deleted": id })))
    }

    pub async fn list_audit_logs(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
    ) -> Result<Response, ServiceError> {
        Ok(ok_json(state.service.list_audit_logs(&scope).await?))
    }
    pub async fn create_audit_log(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Json(payload): Json<AuditLogDoc>,
    ) -> Result<Response, ServiceError> {
        Ok(created_json(
            state.service.record_audit_log(&scope, payload).await?,
        ))
    }

    pub async fn list_contact_messages(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
    ) -> Result<Response, ServiceError> {
        Ok(ok_json(state.service.list_contact_messages(&scope).await?))
    }
    pub async fn create_contact_message(
        State(state): State<AppState>,
        Json(payload): Json<ContactMessageDoc>,
    ) -> Result<Response, ServiceError> {
        Ok(created_json(
            state.service.create_contact_message(payload).await?,
        ))
    }
    pub async fn delete_contact_message(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Path(id): Path<String>,
    ) -> Result<Response, ServiceError> {
        state.service.delete_contact_message(&scope, &id).await?;
        Ok(ok_json(json!({ "deleted": id })))
    }
}
