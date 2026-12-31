use std::collections::HashMap;
use std::sync::Arc;
use std::time::{SystemTime, UNIX_EPOCH};

use axum::{
    body::{to_bytes, Body},
    extract::State,
    http::{HeaderMap, Request, StatusCode},
    middleware::Next,
    response::{IntoResponse, Response},
    Json,
};
use hmac::{Hmac, Mac};
use serde_json::json;
use sha2::{Digest, Sha256};
use subtle::ConstantTimeEq;
use tokio::sync::RwLock;

use crate::config::AppConfig;

type HmacSha256 = Hmac<Sha256>;

const MAX_TIMESTAMP_SKEW_SECS: i64 = 60;
const MAX_BODY_BYTES: usize = 5 * 1024 * 1024;
const RATE_LIMIT_WINDOW_SECS: i64 = 60;
const RATE_LIMIT_MAX_REQUESTS: u32 = 300;

#[derive(Debug, Clone)]
pub enum RlsScope {
    PublicRead,
    Admin {
        admin_id: String,
        role: String,
        permissions: Vec<String>,
    },
}

impl RlsScope {
    pub fn can(&self, resource: &str, action: &str) -> bool {
        match self {
            RlsScope::PublicRead => action == "read",
            RlsScope::Admin {
                role, permissions, ..
            } => {
                if role == "SUPER_ADMIN" {
                    return true;
                }
                let needed = format!("{}:{}", resource, action);
                permissions.iter().any(|p| p == &needed || p == "*:*")
            }
        }
    }

    pub fn admin_id(&self) -> Option<&str> {
        match self {
            RlsScope::PublicRead => None,
            RlsScope::Admin { admin_id, .. } => Some(admin_id.as_str()),
        }
    }
}

pub struct ClientSecurityGuard {
    config: AppConfig,
    seen_nonces: RwLock<HashMap<String, i64>>,
    rate_buckets: RwLock<HashMap<String, (i64, u32)>>,
}

impl ClientSecurityGuard {
    pub fn new(config: AppConfig) -> Self {
        Self {
            config,
            seen_nonces: RwLock::new(HashMap::new()),
            rate_buckets: RwLock::new(HashMap::new()),
        }
    }

    pub fn compute_signature(
        secret: &str,
        method: &str,
        path_and_query: &str,
        timestamp: &str,
        nonce: &str,
        admin_ctx: &str,
        body: &[u8],
    ) -> String {
        let mut body_hasher = Sha256::new();
        body_hasher.update(body);
        let body_hash = hex::encode(body_hasher.finalize());

        let canonical = format!(
            "{}\n{}\n{}\n{}\n{}\n{}",
            method.to_uppercase(),
            path_and_query,
            timestamp,
            nonce,
            admin_ctx,
            body_hash
        );

        let mut mac =
            HmacSha256::new_from_slice(secret.as_bytes()).expect("HMAC accepts any key size");
        mac.update(canonical.as_bytes());
        hex::encode(mac.finalize().into_bytes())
    }

    fn constant_time_eq(a: &str, b: &str) -> bool {
        if a.len() != b.len() {
            return false;
        }
        bool::from(a.as_bytes().ct_eq(b.as_bytes()))
    }

    fn now_secs() -> i64 {
        SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_secs() as i64
    }

    async fn check_rate_limit(&self, key: &str, now: i64) -> bool {
        let mut buckets = self.rate_buckets.write().await;
        buckets.retain(|_, (window_start, _)| now - *window_start < RATE_LIMIT_WINDOW_SECS);
        let entry = buckets.entry(key.to_string()).or_insert((now, 0));
        if now - entry.0 >= RATE_LIMIT_WINDOW_SECS {
            *entry = (now, 1);
            true
        } else if entry.1 < RATE_LIMIT_MAX_REQUESTS {
            entry.1 += 1;
            true
        } else {
            false
        }
    }

    async fn register_nonce(&self, nonce: &str, now: i64) -> bool {
        let mut store = self.seen_nonces.write().await;
        store.retain(|_, ts| now - *ts <= MAX_TIMESTAMP_SKEW_SECS * 2);
        if store.contains_key(nonce) {
            return false;
        }
        store.insert(nonce.to_string(), now);
        true
    }

    pub async fn verify_request(
        &self,
        headers: &HeaderMap,
        method: &str,
        path_and_query: &str,
        body: &[u8],
    ) -> Result<RlsScope, (StatusCode, &'static str)> {
        let now = Self::now_secs();

        if let Some(origin) = headers.get("origin").and_then(|v| v.to_str().ok()) {
            if !self.config.is_allowed_origin(origin) {
                return Err((StatusCode::FORBIDDEN, "Untrusted origin"));
            }
        }
        if let Some(referer) = headers.get("referer").and_then(|v| v.to_str().ok()) {
            if !self.config.is_allowed_referer(referer) {
                return Err((StatusCode::FORBIDDEN, "Untrusted referer"));
            }
        }

        let client_id = headers
            .get("x-client-id")
            .and_then(|v| v.to_str().ok())
            .ok_or((StatusCode::FORBIDDEN, "Direct backend access is forbidden"))?;
        if !Self::constant_time_eq(client_id, &self.config.trusted_client_id) {
            return Err((StatusCode::FORBIDDEN, "Invalid client identity"));
        }

        let internal_secret = headers
            .get("x-internal-secret")
            .and_then(|v| v.to_str().ok())
            .ok_or((StatusCode::FORBIDDEN, "Missing internal client secret"))?;
        if !Self::constant_time_eq(internal_secret, &self.config.internal_api_secret) {
            return Err((StatusCode::FORBIDDEN, "Invalid internal client secret"));
        }

        if !self.check_rate_limit(client_id, now).await {
            return Err((StatusCode::TOO_MANY_REQUESTS, "Rate limit exceeded"));
        }

        let ts_str = headers
            .get("x-request-timestamp")
            .and_then(|v| v.to_str().ok())
            .ok_or((StatusCode::FORBIDDEN, "Missing request timestamp"))?;
        let ts_val = ts_str
            .parse::<i64>()
            .map_err(|_| (StatusCode::FORBIDDEN, "Invalid request timestamp"))?;
        if (now - ts_val).abs() > MAX_TIMESTAMP_SKEW_SECS {
            return Err((StatusCode::FORBIDDEN, "Request timestamp expired"));
        }

        let nonce = headers
            .get("x-request-nonce")
            .and_then(|v| v.to_str().ok())
            .ok_or((StatusCode::FORBIDDEN, "Missing request nonce"))?;
        if nonce.len() < 16 || nonce.len() > 128 {
            return Err((StatusCode::FORBIDDEN, "Invalid request nonce"));
        }

        let admin_id = headers
            .get("x-admin-id")
            .and_then(|v| v.to_str().ok())
            .unwrap_or("");
        let admin_role = headers
            .get("x-admin-role")
            .and_then(|v| v.to_str().ok())
            .unwrap_or("");
        let admin_perms = headers
            .get("x-admin-permissions")
            .and_then(|v| v.to_str().ok())
            .unwrap_or("");
        let admin_ctx = if !admin_id.is_empty() && !admin_role.is_empty() {
            format!("{}|{}|{}", admin_id, admin_role, admin_perms)
        } else {
            String::new()
        };

        let provided_sig = headers
            .get("x-request-signature")
            .and_then(|v| v.to_str().ok())
            .ok_or((StatusCode::FORBIDDEN, "Missing HMAC request signature"))?;
        let expected_sig = Self::compute_signature(
            &self.config.internal_hmac_secret,
            method,
            path_and_query,
            ts_str,
            nonce,
            &admin_ctx,
            body,
        );
        if !Self::constant_time_eq(provided_sig, &expected_sig) {
            return Err((StatusCode::FORBIDDEN, "Invalid HMAC request signature"));
        }

        if !self.register_nonce(nonce, now).await {
            return Err((StatusCode::FORBIDDEN, "Replayed request nonce"));
        }

        let scope = if !admin_id.is_empty() && !admin_role.is_empty() {
            let permissions = admin_perms
                .split(',')
                .filter(|s| !s.trim().is_empty())
                .map(|s| s.trim().to_string())
                .collect();
            RlsScope::Admin {
                admin_id: admin_id.to_string(),
                role: admin_role.to_string(),
                permissions,
            }
        } else {
            RlsScope::PublicRead
        };

        Ok(scope)
    }
}

pub async fn client_only_middleware(
    State(guard): State<Arc<ClientSecurityGuard>>,
    req: Request<Body>,
    next: Next,
) -> Response {
    let (parts, body) = req.into_parts();
    let method = parts.method.as_str().to_string();
    let path_and_query = parts
        .uri
        .path_and_query()
        .map(|pq| pq.as_str().to_string())
        .unwrap_or_else(|| parts.uri.path().to_string());

    let body_bytes = match to_bytes(body, MAX_BODY_BYTES).await {
        Ok(bytes) => bytes,
        Err(_) => {
            return (
                StatusCode::PAYLOAD_TOO_LARGE,
                Json(json!({ "error": "Payload exceeds maximum allowed size" })),
            )
                .into_response();
        }
    };

    match guard
        .verify_request(&parts.headers, &method, &path_and_query, &body_bytes)
        .await
    {
        Ok(scope) => {
            let mut rebuilt = Request::from_parts(parts, Body::from(body_bytes));
            rebuilt.extensions_mut().insert(scope);
            next.run(rebuilt).await
        }
        Err((status, msg)) => (status, Json(json!({ "error": msg }))).into_response(),
    }
}
