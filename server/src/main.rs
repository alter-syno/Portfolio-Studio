use std::sync::Arc;
use std::time::Duration;

use mongodb::{options::ClientOptions, Client};
use portfolio_server::{
    analytics_repository::AnalyticsRepository,
    config::AppConfig,
    controllers::AppState,
    repositories::PortfolioRepository,
    routes::RouteRegistry,
    services::{AnalyticsService, PortfolioService},
};
use tokio::net::TcpListener;
use tracing_subscriber::EnvFilter;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    tracing_subscriber::fmt()
        .with_env_filter(
            EnvFilter::try_from_default_env().unwrap_or_else(|_| EnvFilter::new("info")),
        )
        .init();

    let config = AppConfig::from_env()?;
    let mut client_options = ClientOptions::parse(&config.mongodb_uri).await?;
    client_options.max_pool_size = Some(20);
    client_options.min_pool_size = Some(2);
    client_options.connect_timeout = Some(Duration::from_secs(10));
    client_options.server_selection_timeout = Some(Duration::from_secs(10));

    let mongo_client = Client::with_options(client_options)?;
    let db = mongo_client.database(&config.mongodb_db_name);

    let repo = PortfolioRepository::new(db.clone());
    let analytics_repo = AnalyticsRepository::new(db);
    tokio::try_join!(repo.ensure_indexes(), analytics_repo.ensure_indexes())?;
    tracing::info!("MongoDB pool ready and all portfolio + analytics indexes verified.");

    let service = Arc::new(PortfolioService::new(repo));
    let analytics = Arc::new(AnalyticsService::new(analytics_repo));
    let state = AppState { service, analytics };
    let app = RouteRegistry::build_router(state, config.clone());

    let addr = config.bind_addr();
    let listener = TcpListener::bind(&addr).await?;
    tracing::info!("Portfolio Rust Axum server listening on http://{}", addr);

    axum::serve(listener, app).await?;
    Ok(())
}
