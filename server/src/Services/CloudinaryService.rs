use std::path::Path;
use std::time::{SystemTime, UNIX_EPOCH};

use reqwest::multipart::{Form, Part};
use serde::Deserialize;
use sha1::{Digest, Sha1};
use thiserror::Error;

use crate::config::AppConfig;

#[derive(Debug, Error)]
pub enum CloudinaryError {
    #[error("Failed to read file for Cloudinary upload: {0}")]
    Io(#[from] std::io::Error),
    #[error("Cloudinary HTTP request failed: {0}")]
    Http(#[from] reqwest::Error),
    #[error("Cloudinary rejected upload: {0}")]
    Api(String),
}

#[derive(Debug, Deserialize)]
struct CloudinaryUploadResponse {
    secure_url: Option<String>,
    error: Option<CloudinaryApiError>,
}

#[derive(Debug, Deserialize)]
struct CloudinaryApiError {
    message: String,
}

pub struct CloudinaryService {
    cloud_name: String,
    api_key: String,
    api_secret: String,
    client: reqwest::Client,
}

impl CloudinaryService {
    pub fn new(config: &AppConfig) -> Self {
        Self {
            cloud_name: config.cloudinary_cloud_name.clone(),
            api_key: config.cloudinary_api_key.clone(),
            api_secret: config.cloudinary_api_secret.clone(),
            client: reqwest::Client::new(),
        }
    }

    fn sign_params(&self, folder: &str, public_id: &str, timestamp: u64) -> String {
        let to_sign = format!(
            "folder={}&overwrite=true&public_id={}&timestamp={}{}",
            folder, public_id, timestamp, self.api_secret
        );
        let mut hasher = Sha1::new();
        hasher.update(to_sign.as_bytes());
        hex::encode(hasher.finalize())
    }

    pub async fn upload_local_file(
        &self,
        file_path: &Path,
        folder: &str,
        public_id: &str,
    ) -> Result<String, CloudinaryError> {
        let bytes = tokio::fs::read(file_path).await?;
        let file_name = file_path
            .file_name()
            .and_then(|n| n.to_str())
            .unwrap_or("asset.webp")
            .to_string();

        let timestamp = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_secs();
        let signature = self.sign_params(folder, public_id, timestamp);

        let endpoint = format!(
            "https://api.cloudinary.com/v1_1/{}/image/upload",
            self.cloud_name
        );

        let file_part = Part::bytes(bytes).file_name(file_name);
        let form = Form::new()
            .part("file", file_part)
            .text("api_key", self.api_key.clone())
            .text("timestamp", timestamp.to_string())
            .text("folder", folder.to_string())
            .text("public_id", public_id.to_string())
            .text("overwrite", "true")
            .text("signature", signature);

        let response = self.client.post(endpoint).multipart(form).send().await?;
        let payload: CloudinaryUploadResponse = response.json().await?;

        if let Some(err) = payload.error {
            return Err(CloudinaryError::Api(err.message));
        }

        payload
            .secure_url
            .ok_or_else(|| CloudinaryError::Api("Missing secure_url in response".to_string()))
    }
}
