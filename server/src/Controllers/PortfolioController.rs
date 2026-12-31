use axum::{
    extract::{Extension, Path, State},
    http::StatusCode,
    response::{IntoResponse, Response},
    Json,
};
use serde_json::json;

use crate::controllers::response_helpers::{created_json, ok_json, AppState};
use crate::models::{
    EducationDoc, ExperienceDoc, HeroPhotoDoc, ProjectDoc, SiteProfileDoc, SocialLinkDoc,
    TechStackDoc,
};
use crate::security::RlsScope;
use crate::services::ServiceError;

pub struct PortfolioController;

impl PortfolioController {
    pub async fn health() -> impl IntoResponse {
        (StatusCode::OK, Json(json!({ "status": "ok" })))
    }

    pub async fn get_bundle(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
    ) -> Result<Response, ServiceError> {
        let bundle = state.service.get_full_bundle(&scope).await?;
        Ok(ok_json(bundle))
    }

    pub async fn get_profile(State(state): State<AppState>) -> Result<Response, ServiceError> {
        Ok(ok_json(state.service.get_profile().await?))
    }
    pub async fn update_profile(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Json(payload): Json<SiteProfileDoc>,
    ) -> Result<Response, ServiceError> {
        Ok(ok_json(state.service.save_profile(&scope, payload).await?))
    }

    pub async fn list_hero_photos(State(state): State<AppState>) -> Result<Response, ServiceError> {
        Ok(ok_json(state.service.list_hero_photos().await?))
    }
    pub async fn create_hero_photo(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Json(payload): Json<HeroPhotoDoc>,
    ) -> Result<Response, ServiceError> {
        Ok(created_json(state.service.save_hero_photo(&scope, payload, false).await?))
    }
    pub async fn update_hero_photo(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Path(id): Path<String>,
        Json(mut payload): Json<HeroPhotoDoc>,
    ) -> Result<Response, ServiceError> {
        payload.id = id;
        Ok(ok_json(state.service.save_hero_photo(&scope, payload, true).await?))
    }
    pub async fn delete_hero_photo(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Path(id): Path<String>,
    ) -> Result<Response, ServiceError> {
        state.service.delete_hero_photo(&scope, &id).await?;
        Ok(ok_json(json!({ "deleted": id })))
    }

    pub async fn list_socials(State(state): State<AppState>) -> Result<Response, ServiceError> {
        Ok(ok_json(state.service.list_socials().await?))
    }
    pub async fn create_social(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Json(payload): Json<SocialLinkDoc>,
    ) -> Result<Response, ServiceError> {
        Ok(created_json(state.service.save_social(&scope, payload, false).await?))
    }
    pub async fn update_social(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Path(id): Path<String>,
        Json(mut payload): Json<SocialLinkDoc>,
    ) -> Result<Response, ServiceError> {
        payload.id = id;
        Ok(ok_json(state.service.save_social(&scope, payload, true).await?))
    }
    pub async fn delete_social(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Path(id): Path<String>,
    ) -> Result<Response, ServiceError> {
        state.service.delete_social(&scope, &id).await?;
        Ok(ok_json(json!({ "deleted": id })))
    }

    pub async fn list_experiences(State(state): State<AppState>) -> Result<Response, ServiceError> {
        Ok(ok_json(state.service.list_experiences().await?))
    }
    pub async fn create_experience(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Json(payload): Json<ExperienceDoc>,
    ) -> Result<Response, ServiceError> {
        Ok(created_json(state.service.save_experience(&scope, payload, false).await?))
    }
    pub async fn update_experience(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Path(id): Path<String>,
        Json(mut payload): Json<ExperienceDoc>,
    ) -> Result<Response, ServiceError> {
        payload.id = id;
        Ok(ok_json(state.service.save_experience(&scope, payload, true).await?))
    }
    pub async fn delete_experience(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Path(id): Path<String>,
    ) -> Result<Response, ServiceError> {
        state.service.delete_experience(&scope, &id).await?;
        Ok(ok_json(json!({ "deleted": id })))
    }

    pub async fn list_education(State(state): State<AppState>) -> Result<Response, ServiceError> {
        Ok(ok_json(state.service.list_education().await?))
    }
    pub async fn create_education(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Json(payload): Json<EducationDoc>,
    ) -> Result<Response, ServiceError> {
        Ok(created_json(state.service.save_education(&scope, payload, false).await?))
    }
    pub async fn update_education(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Path(id): Path<String>,
        Json(mut payload): Json<EducationDoc>,
    ) -> Result<Response, ServiceError> {
        payload.id = id;
        Ok(ok_json(state.service.save_education(&scope, payload, true).await?))
    }
    pub async fn delete_education(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Path(id): Path<String>,
    ) -> Result<Response, ServiceError> {
        state.service.delete_education(&scope, &id).await?;
        Ok(ok_json(json!({ "deleted": id })))
    }

    pub async fn list_tech_stack(State(state): State<AppState>) -> Result<Response, ServiceError> {
        Ok(ok_json(state.service.list_tech_stack().await?))
    }
    pub async fn create_tech_stack(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Json(payload): Json<TechStackDoc>,
    ) -> Result<Response, ServiceError> {
        Ok(created_json(state.service.save_tech_stack(&scope, payload, false).await?))
    }
    pub async fn update_tech_stack(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Path(id): Path<String>,
        Json(mut payload): Json<TechStackDoc>,
    ) -> Result<Response, ServiceError> {
        payload.id = id;
        Ok(ok_json(state.service.save_tech_stack(&scope, payload, true).await?))
    }
    pub async fn delete_tech_stack(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Path(id): Path<String>,
    ) -> Result<Response, ServiceError> {
        state.service.delete_tech_stack(&scope, &id).await?;
        Ok(ok_json(json!({ "deleted": id })))
    }

    pub async fn list_projects(State(state): State<AppState>) -> Result<Response, ServiceError> {
        Ok(ok_json(state.service.list_projects().await?))
    }
    pub async fn create_project(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Json(payload): Json<ProjectDoc>,
    ) -> Result<Response, ServiceError> {
        Ok(created_json(state.service.save_project(&scope, payload, false).await?))
    }
    pub async fn update_project(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Path(id): Path<String>,
        Json(mut payload): Json<ProjectDoc>,
    ) -> Result<Response, ServiceError> {
        payload.id = id;
        Ok(ok_json(state.service.save_project(&scope, payload, true).await?))
    }
    pub async fn delete_project(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Path(id): Path<String>,
    ) -> Result<Response, ServiceError> {
        state.service.delete_project(&scope, &id).await?;
        Ok(ok_json(json!({ "deleted": id })))
    }
}
