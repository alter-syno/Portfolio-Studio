use std::time::{SystemTime, UNIX_EPOCH};

use axum::http::{HeaderMap, HeaderValue, StatusCode};
use chrono::Utc;
use portfolio_server::{
    config::AppConfig,
    models::{ArticleDoc, ArticleSectionDoc, ProjectDoc, PRIMARY_PROFILE_ID},
    security::{ClientSecurityGuard, RlsScope},
    validators::PortfolioValidator,
};

fn test_config() -> AppConfig {
    AppConfig {
        host: "127.0.0.1".into(),
        port: 8080,
        allowed_client_origin: "http://localhost:3000".into(),
        allowed_client_origins: vec![
            "http://localhost:3000".into(),
            "https://jhonladines.top".into(),
            "https://www.jhonladines.top".into(),
            "https://jhonladines.vercel.app".into(),
        ],
        trusted_client_id: "portfolio-nextjs-server".into(),
        internal_api_secret: "s".repeat(64),
        internal_hmac_secret: "h".repeat(64),
        mongodb_uri: "mongodb://localhost:27017".into(),
        mongodb_db_name: "portfolio_test".into(),
        cloudinary_cloud_name: "demo".into(),
        cloudinary_api_key: "key".into(),
        cloudinary_api_secret: "secret".into(),
        seed_admin_email: "contact@jhonladines.top".into(),
        seed_admin_username: "jhon".into(),
    }
}

fn now_ts() -> String {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_secs()
        .to_string()
}

fn signed_headers(
    cfg: &AppConfig,
    method: &str,
    path: &str,
    nonce: &str,
    body: &[u8],
    admin: Option<(&str, &str, &str)>,
) -> HeaderMap {
    let ts = now_ts();
    let admin_ctx = match admin {
        Some((id, role, perms)) => format!("{}|{}|{}", id, role, perms),
        None => String::new(),
    };
    let sig = ClientSecurityGuard::compute_signature(
        &cfg.internal_hmac_secret,
        method,
        path,
        &ts,
        nonce,
        &admin_ctx,
        body,
    );

    let mut headers = HeaderMap::new();
    headers.insert("x-client-id", HeaderValue::from_str(&cfg.trusted_client_id).unwrap());
    headers.insert("x-internal-secret", HeaderValue::from_str(&cfg.internal_api_secret).unwrap());
    headers.insert("x-request-timestamp", HeaderValue::from_str(&ts).unwrap());
    headers.insert("x-request-nonce", HeaderValue::from_str(nonce).unwrap());
    headers.insert("x-request-signature", HeaderValue::from_str(&sig).unwrap());

    if let Some((id, role, perms)) = admin {
        headers.insert("x-admin-id", HeaderValue::from_str(id).unwrap());
        headers.insert("x-admin-role", HeaderValue::from_str(role).unwrap());
        headers.insert("x-admin-permissions", HeaderValue::from_str(perms).unwrap());
    }
    headers
}

#[tokio::test]
async fn rejects_direct_postman_or_curl_without_headers() {
    let cfg = test_config();
    let guard = ClientSecurityGuard::new(cfg);
    let headers = HeaderMap::new();

    let res = guard
        .verify_request(&headers, "GET", "/api/v1/bundle", b"")
        .await;
    assert_eq!(res.unwrap_err().0, StatusCode::FORBIDDEN);
}

#[tokio::test]
async fn rejects_untrusted_browser_origin() {
    let cfg = test_config();
    let guard = ClientSecurityGuard::new(cfg.clone());
    let mut headers = signed_headers(
        &cfg,
        "GET",
        "/api/v1/bundle",
        "nonce-origin-test-123456",
        b"",
        None,
    );
    headers.insert("origin", HeaderValue::from_static("https://evil.example.com"));

    let res = guard
        .verify_request(&headers, "GET", "/api/v1/bundle", b"")
        .await;
    assert_eq!(res.unwrap_err().0, StatusCode::FORBIDDEN);
}

#[tokio::test]
async fn rejects_tampered_body_signature() {
    let cfg = test_config();
    let guard = ClientSecurityGuard::new(cfg.clone());
    let headers = signed_headers(
        &cfg,
        "POST",
        "/api/v1/projects",
        "nonce-tamper-test-123456",
        br#"{"title":"Original"}"#,
        Some(("admin-1", "SUPER_ADMIN", "*:*")),
    );

    let res = guard
        .verify_request(&headers, "POST", "/api/v1/projects", br#"{"title":"Tampered"}"#)
        .await;
    assert_eq!(res.unwrap_err().0, StatusCode::FORBIDDEN);
}

#[tokio::test]
async fn accepts_valid_signed_request_and_blocks_replay() {
    let cfg = test_config();
    let guard = ClientSecurityGuard::new(cfg.clone());
    let nonce = "nonce-valid-unique-12345678";
    let headers = signed_headers(&cfg, "GET", "/api/v1/bundle", nonce, b"", None);

    let first = guard
        .verify_request(&headers, "GET", "/api/v1/bundle", b"")
        .await;
    assert!(matches!(first, Ok(RlsScope::PublicRead)));

    // Replaying exact same signed request must fail
    let replay = guard
        .verify_request(&headers, "GET", "/api/v1/bundle", b"")
        .await;
    assert_eq!(replay.unwrap_err().0, StatusCode::FORBIDDEN);
}

#[test]
fn enforces_rls_scope_permissions() {
    let public_scope = RlsScope::PublicRead;
    assert!(public_scope.can("articles", "read"));
    assert!(!public_scope.can("articles", "update"));

    let editor = RlsScope::Admin {
        admin_id: "ed-1".into(),
        role: "EDITOR".into(),
        permissions: vec!["articles:update".into(), "projects:create".into()],
    };
    assert!(editor.can("articles", "update"));
    assert!(!editor.can("admins", "delete"));

    let super_admin = RlsScope::Admin {
        admin_id: "sa-1".into(),
        role: "SUPER_ADMIN".into(),
        permissions: vec![],
    };
    assert!(super_admin.can("admins", "delete"));
}

#[test]
fn validates_projects_and_articles_strictly() {
    let bad_project = ProjectDoc {
        id: "p1".into(),
        profile_id: PRIMARY_PROFILE_ID.into(),
        owner_admin_id: "a1".into(),
        title: "".into(),
        tagline: "Valid tagline".into(),
        year: "2026".into(),
        tags: vec![],
        url: "ftp://invalid".into(),
        featured: false,
        tone: "neon".into(),
        sort_order: 1,
        updated_at: Utc::now(),
    };
    let err = PortfolioValidator::validate_project(&bad_project).unwrap_err();
    assert!(err.errors.len() >= 3);

    let good_article = ArticleDoc {
        id: "a1".into(),
        profile_id: PRIMARY_PROFILE_ID.into(),
        owner_admin_id: "a1".into(),
        slug: "valid-rust-article".into(),
        date: "DEC 2026".into(),
        read_time: "5 min read".into(),
        title: "Valid Article".into(),
        description: "Clear summary".into(),
        tone: "forest".into(),
        tags: vec!["Rust".into()],
        thumbnail: "https://res.cloudinary.com/demo/image/upload/sample.jpg".into(),
        sections: vec![ArticleSectionDoc {
            heading: "Intro".into(),
            paragraphs: vec!["Body text".into()],
            bullets: None,
            code: None,
        }],
        published: true,
        sort_order: 1,
        updated_at: Utc::now(),
    };
    assert!(PortfolioValidator::validate_article(&good_article).is_ok());
}
