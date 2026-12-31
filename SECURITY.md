# Security Policy

## Supported Versions

Security fixes are applied directly to the `main` branch.

| Version / Branch | Supported |
| --- | --- |
| `main` | Yes |
| Older snapshots | No |

## Security Architecture

This project enforces defense-in-depth across both the Next.js client and Rust Axum server:

- **Client-Only Backend Guard:** Every request to the Rust API requires a valid `X-Client-Id`, `X-Internal-Secret`, ±60s `X-Request-Timestamp`, single-use anti-replay `X-Request-Nonce`, and an `HMAC-SHA256` signature over the HTTP method, path + query, timestamp, nonce, admin context, and SHA-256 body digest.
- **Database Isolation & RLS:** Admin authentication tables live in an isolated `portfolio_auth` PostgreSQL schema on Supabase with Row-Level Security (RLS) policies enabled.
- **Contact Form Protection:** Multi-layer sliding-window rate limiting (per-IP cooldown and window, per-email window, duplicate payload suppression, global DDoS burst shield), 16 KB body cap, origin checks, honeypot field, and minimum fill-time validation.
- **Secret Hygiene:** `.env` files are gitignored; all secrets are validated via Zod (`client/src/Config/Env.ts`) and `AppConfig` (`server/src/Config/AppConfig.rs`) and never logged or exposed to the browser.

## Reporting a Vulnerability

If you discover a security vulnerability, **please do not open a public GitHub issue**.

Instead, email **contact@jhonladines.top** with:
1. A clear description of the vulnerability and its potential impact.
2. Steps to reproduce or a minimal proof-of-concept.
3. Any suggested remediation (optional).

You can expect an acknowledgment within 48 hours and coordinated disclosure once a fix is verified.
