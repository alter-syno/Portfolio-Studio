use std::env;
use thiserror::Error;

#[derive(Debug, Error)]
pub enum ConfigError {
    #[error("Missing required server environment variable(s): {0}")]
    MissingVariables(String),
    #[error("Invalid configuration value for {0}: {1}")]
    InvalidValue(String, String),
}

#[derive(Clone, Debug)]
pub struct AppConfig {
    pub host: String,
    pub port: u16,
    pub allowed_client_origin: String,
    pub allowed_client_origins: Vec<String>,
    pub trusted_client_id: String,
    pub internal_api_secret: String,
    pub internal_hmac_secret: String,
    pub mongodb_uri: String,
    pub mongodb_db_name: String,
    pub cloudinary_cloud_name: String,
    pub cloudinary_api_key: String,
    pub cloudinary_api_secret: String,
    pub seed_admin_email: String,
    pub seed_admin_username: String,
}

impl AppConfig {
    fn load_dotenv_resilient() {
        if dotenvy::dotenv().is_ok() {
            return;
        }
        if let Ok(raw) = std::fs::read_to_string(".env") {
            let cleaned = raw.trim_start_matches('\u{feff}');
            for line in cleaned.lines() {
                let trimmed = line.trim();
                if trimmed.is_empty() || trimmed.starts_with('#') {
                    continue;
                }
                if let Some((k, v)) = trimmed.split_once('=') {
                    let key = k.trim();
                    let val = v.trim().trim_matches('"').trim_matches('\'');
                    if !key.is_empty() && env::var_os(key).is_none() {
                        env::set_var(key, val);
                    }
                }
            }
        }
    }

    pub fn from_env() -> Result<Self, ConfigError> {
        Self::load_dotenv_resilient();

        let required_keys = [
            "INTERNAL_API_SECRET",
            "INTERNAL_HMAC_SECRET",
            "MONGODB_URI",
            "MONGODB_DB_NAME",
            "CLOUDINARY_CLOUD_NAME",
            "CLOUDINARY_API_KEY",
            "CLOUDINARY_API_SECRET",
        ];

        let mut missing = Vec::new();
        for key in required_keys {
            match env::var(key) {
                Ok(val) if !val.trim().is_empty() => {}
                _ => missing.push(key),
            }
        }

        if !missing.is_empty() {
            return Err(ConfigError::MissingVariables(missing.join(", ")));
        }

        let host = env::var("HOST").unwrap_or_else(|_| "127.0.0.1".to_string());
        let port_raw = env::var("PORT").unwrap_or_else(|_| "8080".to_string());
        let port = port_raw
            .parse::<u16>()
            .map_err(|_| ConfigError::InvalidValue("PORT".to_string(), "must be a valid u16".to_string()))?;

        let internal_api_secret = env::var("INTERNAL_API_SECRET").unwrap();
        let internal_hmac_secret = env::var("INTERNAL_HMAC_SECRET").unwrap();
        if internal_api_secret.len() < 32 {
            return Err(ConfigError::InvalidValue(
                "INTERNAL_API_SECRET".to_string(),
                "must be at least 32 characters".to_string(),
            ));
        }
        if internal_hmac_secret.len() < 32 {
            return Err(ConfigError::InvalidValue(
                "INTERNAL_HMAC_SECRET".to_string(),
                "must be at least 32 characters".to_string(),
            ));
        }

        let allowed_raw = env::var("ALLOWED_CLIENT_ORIGIN").unwrap_or_else(|_| {
            "http://localhost:3000,https://jhonladines.top,https://www.jhonladines.top,https://jhonladines.vercel.app".to_string()
        });
        let allowed_client_origins: Vec<String> = allowed_raw
            .split(',')
            .map(|s| s.trim().trim_end_matches('/').to_string())
            .filter(|s| !s.is_empty())
            .collect();
        let primary_origin = allowed_client_origins
            .first()
            .cloned()
            .unwrap_or_else(|| "http://localhost:3000".to_string());

        Ok(Self {
            host,
            port,
            allowed_client_origin: primary_origin,
            allowed_client_origins,
            trusted_client_id: env::var("TRUSTED_CLIENT_ID")
                .unwrap_or_else(|_| "portfolio-nextjs-server".to_string()),
            internal_api_secret,
            internal_hmac_secret,
            mongodb_uri: env::var("MONGODB_URI").unwrap(),
            mongodb_db_name: env::var("MONGODB_DB_NAME").unwrap(),
            cloudinary_cloud_name: env::var("CLOUDINARY_CLOUD_NAME").unwrap(),
            cloudinary_api_key: env::var("CLOUDINARY_API_KEY").unwrap(),
            cloudinary_api_secret: env::var("CLOUDINARY_API_SECRET").unwrap(),
            seed_admin_email: env::var("SEED_ADMIN_EMAIL")
                .unwrap_or_else(|_| "contact@jhonladines.top".to_string()),
            seed_admin_username: env::var("SEED_ADMIN_USERNAME")
                .unwrap_or_else(|_| "jhon".to_string()),
        })
    }

    pub fn bind_addr(&self) -> String {
        format!("{}:{}", self.host, self.port)
    }

    pub fn is_allowed_origin(&self, origin: &str) -> bool {
        let normalized = origin.trim().trim_end_matches('/');
        self.allowed_client_origins
            .iter()
            .any(|allowed| allowed == normalized)
    }

    pub fn is_allowed_referer(&self, referer: &str) -> bool {
        self.allowed_client_origins
            .iter()
            .any(|allowed| referer.starts_with(allowed))
    }
}
