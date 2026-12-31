use axum::{
    extract::{Extension, Query, State},
    response::Response,
    Json,
};

use crate::analytics_models::{AnalyticsEventDoc, AnalyticsQuery};
use crate::controllers::response_helpers::{created_json, ok_json, AppState};
use crate::security::RlsScope;
use crate::services::ServiceError;

pub struct AnalyticsController;

impl AnalyticsController {
    pub async fn record_event(
        State(state): State<AppState>,
        Json(payload): Json<AnalyticsEventDoc>,
    ) -> Result<Response, ServiceError> {
        let saved = state.analytics.record_event(payload).await?;
        Ok(created_json(saved))
    }

    pub async fn get_summary(
        State(state): State<AppState>,
        Extension(scope): Extension<RlsScope>,
        Query(query): Query<AnalyticsQuery>,
    ) -> Result<Response, ServiceError> {
        let summary = state
            .analytics
            .get_summary(&scope, &query.range, &query.scope)
            .await?;
        Ok(ok_json(summary))
    }

    pub async fn get_public_summary(
        State(state): State<AppState>,
        Query(query): Query<AnalyticsQuery>,
    ) -> Result<Response, ServiceError> {
        let summary = state.analytics.get_public_summary(&query.range).await?;
        Ok(ok_json(summary))
    }
}
