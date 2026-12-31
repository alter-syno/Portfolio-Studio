use std::sync::Arc;

use axum::{
    http::StatusCode,
    response::{IntoResponse, Response},
    Json,
};
use serde::Serialize;
use serde_json::json;

use crate::services::{AnalyticsService, PortfolioService, ServiceError};

#[derive(Clone)]
pub struct AppState {
    pub service: Arc<PortfolioService>,
    pub analytics: Arc<AnalyticsService>,
}

impl IntoResponse for ServiceError {
    fn into_response(self) -> Response {
        match self {
            ServiceError::Forbidden(res, act) => (
                StatusCode::FORBIDDEN,
                Json(json!({ "error": format!("Not allowed to {} {}", act, res) })),
            )
                .into_response(),
            ServiceError::Validation(errs) => (
                StatusCode::UNPROCESSABLE_ENTITY,
                Json(json!({ "error": "Validation failed", "details": errs.errors })),
            )
                .into_response(),
            ServiceError::NotFound => (
                StatusCode::NOT_FOUND,
                Json(json!({ "error": "Resource not found" })),
            )
                .into_response(),
            ServiceError::Repository(err) => {
                tracing::error!("Repository error: {}", err);
                (
                    StatusCode::INTERNAL_SERVER_ERROR,
                    Json(json!({ "error": "Database operation failed" })),
                )
                    .into_response()
            }
        }
    }
}

pub fn ok_json<T: Serialize>(data: T) -> Response {
    (StatusCode::OK, Json(json!({ "data": data }))).into_response()
}

pub fn created_json<T: Serialize>(data: T) -> Response {
    (StatusCode::CREATED, Json(json!({ "data": data }))).into_response()
}
