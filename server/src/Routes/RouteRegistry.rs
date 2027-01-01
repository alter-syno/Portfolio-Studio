use std::sync::Arc;

use axum::{
    http::{HeaderName, HeaderValue, Method},
    middleware,
    routing::{get, put},
    Router,
};
use tower_http::cors::{AllowOrigin, CorsLayer};
use tower_http::trace::TraceLayer;

use crate::config::AppConfig;
use crate::controllers::{
    AnalyticsController, AppState, PortfolioCommunityController, PortfolioController,
};
use crate::security::{client_only_middleware, ClientSecurityGuard};

pub struct RouteRegistry;

impl RouteRegistry {
    pub fn build_router(state: AppState, config: AppConfig) -> Router {
        let guard = Arc::new(ClientSecurityGuard::new(config.clone()));

        let allowed_origins: Vec<HeaderValue> = config
            .allowed_client_origins
            .iter()
            .filter_map(|origin| origin.parse::<HeaderValue>().ok())
            .collect();

        let cors = CorsLayer::new()
            .allow_origin(AllowOrigin::list(allowed_origins))
            .allow_methods([Method::GET, Method::POST, Method::PUT, Method::DELETE])
            .allow_headers([
                HeaderName::from_static("content-type"),
                HeaderName::from_static("x-client-id"),
                HeaderName::from_static("x-internal-secret"),
                HeaderName::from_static("x-request-timestamp"),
                HeaderName::from_static("x-request-nonce"),
                HeaderName::from_static("x-request-signature"),
                HeaderName::from_static("x-admin-id"),
                HeaderName::from_static("x-admin-role"),
                HeaderName::from_static("x-admin-permissions"),
            ]);

        let api_routes = Router::new()
            .route("/health", get(PortfolioController::health))
            .route("/bundle", get(PortfolioController::get_bundle))
            .route(
                "/profile",
                get(PortfolioController::get_profile).put(PortfolioController::update_profile),
            )
            .route(
                "/hero-photos",
                get(PortfolioController::list_hero_photos)
                    .post(PortfolioController::create_hero_photo),
            )
            .route(
                "/hero-photos/{id}",
                put(PortfolioController::update_hero_photo)
                    .delete(PortfolioController::delete_hero_photo),
            )
            .route(
                "/socials",
                get(PortfolioController::list_socials).post(PortfolioController::create_social),
            )
            .route(
                "/socials/{id}",
                put(PortfolioController::update_social).delete(PortfolioController::delete_social),
            )
            .route(
                "/experiences",
                get(PortfolioController::list_experiences)
                    .post(PortfolioController::create_experience),
            )
            .route(
                "/experiences/{id}",
                put(PortfolioController::update_experience)
                    .delete(PortfolioController::delete_experience),
            )
            .route(
                "/education",
                get(PortfolioController::list_education).post(PortfolioController::create_education),
            )
            .route(
                "/education/{id}",
                put(PortfolioController::update_education)
                    .delete(PortfolioController::delete_education),
            )
            .route(
                "/tech-stack",
                get(PortfolioController::list_tech_stack)
                    .post(PortfolioController::create_tech_stack),
            )
            .route(
                "/tech-stack/{id}",
                put(PortfolioController::update_tech_stack)
                    .delete(PortfolioController::delete_tech_stack),
            )
            .route(
                "/projects",
                get(PortfolioController::list_projects).post(PortfolioController::create_project),
            )
            .route(
                "/projects/{id}",
                put(PortfolioController::update_project).delete(PortfolioController::delete_project),
            )
            .route(
                "/content",
                get(PortfolioController::list_content).post(PortfolioController::create_content),
            )
            .route(
                "/content/{id}",
                put(PortfolioController::update_content).delete(PortfolioController::delete_content),
            )
            .route(
                "/articles",
                get(PortfolioController::list_articles).post(PortfolioController::create_article),
            )
            .route(
                "/articles/slug/{slug}",
                get(PortfolioController::get_article_by_slug),
            )
            .route(
                "/articles/{id}",
                put(PortfolioController::update_article).delete(PortfolioController::delete_article),
            )
            .route(
                "/study-tracks",
                get(PortfolioController::list_study_tracks)
                    .post(PortfolioController::create_study_track),
            )
            .route(
                "/study-tracks/{id}",
                put(PortfolioController::update_study_track)
                    .delete(PortfolioController::delete_study_track),
            )
            .route(
                "/comparison-rows",
                get(PortfolioController::list_comparison_rows)
                    .post(PortfolioController::create_comparison_row),
            )
            .route(
                "/comparison-rows/{id}",
                put(PortfolioController::update_comparison_row)
                    .delete(PortfolioController::delete_comparison_row),
            )
            .route(
                "/audit-logs",
                get(PortfolioController::list_audit_logs)
                    .post(PortfolioController::create_audit_log),
            )
            .route(
                "/contact-messages",
                get(PortfolioController::list_contact_messages)
                    .post(PortfolioController::create_contact_message),
            )
            .route(
                "/contact-messages/{id}",
                axum::routing::delete(PortfolioController::delete_contact_message),
            )
            .route(
                "/services",
                get(PortfolioCommunityController::list_services)
                    .post(PortfolioCommunityController::create_service),
            )
            .route(
                "/services/{id}",
                put(PortfolioCommunityController::update_service)
                    .delete(PortfolioCommunityController::delete_service),
            )
            .route(
                "/guestbook",
                get(PortfolioCommunityController::list_guestbook)
                    .post(PortfolioCommunityController::create_guestbook_entry),
            )
            .route(
                "/guestbook/{id}",
                put(PortfolioCommunityController::update_guestbook_entry)
                    .delete(PortfolioCommunityController::delete_guestbook_entry),
            )
            .route(
                "/guestbook/sync-avatar",
                axum::routing::post(PortfolioCommunityController::sync_guestbook_avatar),
            )
            .route(
                "/guestbook/profile/ensure",
                axum::routing::post(PortfolioCommunityController::ensure_guestbook_profile),
            )
            .route(
                "/guestbook/profile",
                put(PortfolioCommunityController::update_guestbook_profile),
            )
            .route(
                "/guestbook/{id}/react",
                axum::routing::post(PortfolioCommunityController::react_guestbook_entry),
            )
            .route(
                "/analytics/events",
                axum::routing::post(AnalyticsController::record_event),
            )
            .route(
                "/analytics/summary",
                get(AnalyticsController::get_summary),
            )
            .route(
                "/analytics/public",
                get(AnalyticsController::get_public_summary),
            );

        Router::new()
            .nest("/api/v1", api_routes)
            .layer(middleware::from_fn_with_state(
                guard,
                client_only_middleware,
            ))
            .layer(cors)
            .layer(TraceLayer::new_for_http())
            .with_state(state)
    }
}
