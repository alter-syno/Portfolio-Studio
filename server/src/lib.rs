#[path = "Config/AppConfig.rs"]
pub mod config;

#[path = "Cache/BundleCache.rs"]
pub mod cache;

#[path = "Models/PortfolioModels.rs"]
pub mod models;

#[path = "Models/AnalyticsModels.rs"]
pub mod analytics_models;

#[path = "Validators/PortfolioValidator.rs"]
pub mod validators;

#[path = "Validators/CommunityValidator.rs"]
pub mod community_validator;

#[path = "Security/ClientGuard.rs"]
pub mod security;

#[path = "Repositories/PortfolioRepository.rs"]
pub mod repositories;

#[path = "Repositories/AnalyticsRepository.rs"]
pub mod analytics_repository;

#[path = "Services"]
pub mod services {
    #[path = "PortfolioService.rs"]
    pub mod portfolio_service;
    #[path = "PortfolioContentService.rs"]
    pub mod portfolio_content_service;
    #[path = "PortfolioCommunityService.rs"]
    pub mod portfolio_community_service;
    #[path = "GuestbookProfileService.rs"]
    pub mod guestbook_profile_service;
    #[path = "CloudinaryService.rs"]
    pub mod cloudinary_service;
    #[path = "AnalyticsService.rs"]
    pub mod analytics_service;

    pub use analytics_service::AnalyticsService;
    pub use cloudinary_service::{CloudinaryError, CloudinaryService};
    pub use portfolio_service::{PortfolioService, ServiceError};
}

#[path = "Controllers"]
pub mod controllers {
    #[path = "ResponseHelpers.rs"]
    pub mod response_helpers;
    #[path = "PortfolioController.rs"]
    pub mod portfolio_controller;
    #[path = "PortfolioContentController.rs"]
    pub mod portfolio_content_controller;
    #[path = "PortfolioCommunityController.rs"]
    pub mod portfolio_community_controller;
    #[path = "AnalyticsController.rs"]
    pub mod analytics_controller;

    pub use analytics_controller::AnalyticsController;
    pub use portfolio_community_controller::PortfolioCommunityController;
    pub use portfolio_controller::PortfolioController;
    pub use response_helpers::AppState;
}

#[path = "Routes/RouteRegistry.rs"]
pub mod routes;
