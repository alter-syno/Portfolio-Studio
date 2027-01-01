# Jhon Ladines — Full-Stack Editorial Portfolio

An open-source, full-stack editorial portfolio built with **Next.js 16 (`16.5.3`)**, **Rust (Axum 0.8)**, **MongoDB**, **Supabase PostgreSQL (Prisma + RLS)**, **NextAuth.js v5**, **Cloudinary**, **Brevo**, and **Framer Motion**.

- **Live Portfolio:** [www.jhonladines.top](https://www.jhonladines.top)
- **Author:** Jhon Ladines (`contact@jhonladines.top`)
- **License:** [MIT](./LICENSE)

---

## Architecture Overview

```text
Portfolio-Nextjs/
├── client/                  # Next.js 16 (App Router, React 19, TypeScript, Tailwind v4, Bun)
│   ├── prisma/              # Supabase PostgreSQL schema (portfolio_auth) + RLS SQL + JSON seeds
│   ├── public/              # Static assets, OG images, bespoke editorial article covers
│   ├── src/
│   │   ├── Auth/            # NextAuth.js v5 (Credentials + Google OAuth)
│   │   ├── Config/          # Zod-validated server env & site metadata
│   │   ├── Data/            # Fallback static portfolio data
│   │   ├── Infrastructure/  # Signed Rust API client, Cloudinary, Brevo, Analytics, Rate Limiter
│   │   ├── NewYear/         # Seasonal auto-expiring editorial greeting modal
│   │   ├── Services/        # Portfolio data & Admin RBAC auth services
│   │   ├── UI/              # Modular PascalCase UI components, Framer Motion, Admin Studio
│   │   ├── Validators/      # Zod 4 schemas for auth, contact, and portfolio CRUD
│   │   └── app/             # Public pages, hidden /admin studio, and API routes
│   └── tests/               # Vitest unit tests
├── server/                  # Rust (Axum 0.8, Tokio, Tower HTTP, MongoDB driver)
│   ├── src/
│   │   ├── Cache/           # 30s TTL public bundle cache with write invalidation
│   │   ├── Config/          # Resilient env loader & multi-origin allowlist
│   │   ├── Controllers/     # Portfolio & Analytics HTTP controllers
│   │   ├── Models/          # BSON/Serde models for portfolio & analytics
│   │   ├── Repositories/    # MongoDB repositories with concurrent index bootstrapping
│   │   ├── Routes/          # Axum router + CORS + client-only HMAC middleware
│   │   ├── Security/        # HMAC-SHA256, anti-replay nonce, timestamp skew, rate limit, RLS
│   │   ├── Seeds/           # JSON-driven MongoDB + Cloudinary seeder
│   │   ├── Services/        # Business logic, Cloudinary uploader, Analytics aggregator
│   │   └── Validators/      # Server-side input validators
│   └── tests/               # Rust security & validation integration tests
├── scripts/                 # Local dual-runner scripts (run-local.ps1 / run-local.sh)
├── docs/                    # Deployment & CI/CD configuration guide
└── .github/workflows/       # GitHub Actions CI & CD workflows (Vercel + Render)
```

---

## Key Features

- **Editorial Public Experience:** Home, About Me (with 1-page ATS-friendly CV download), Tech Stack, Projects, Services (`/services`), Content, Articles (with custom editorial covers), Guestbook (`/guestbook` with Google & GitHub OAuth, floating bottom-right chat overlay, auto-generated unique non-removable `@username` + optional website in Profile Settings with tooltips and confirmation dialogs, up to 5 Cloudinary-optimized photos per note with Instagram-style swipeable carousel & full-view lightbox, `(edited)` / `(edited by admin)` indicators, auto-synced Google/GitHub avatars, compact 4-per-page pagination, pinned notes, and heart reactions), Public Stats (`/stats` with 53-week GitHub contribution tiles), Next Up, Contact (with `?subject=` prefill), and a full-viewport 404 page.
- **Interactive Mascot & Motion:** Draggable elastic-rope Claude mascot with 60fps damped spring physics and Web Animations `playbackRate` ramping; lightweight `LazyMotion` Framer Motion primitives across all pages.
- **Hidden Admin Studio (`/admin`):** `noindex` protected dashboard with role-based access control (`SUPER_ADMIN`, `EDITOR`, `VIEWER`), Credentials + Google & GitHub OAuth login, public-wall-mirrored Guestbook moderation studio (live post preview, quick Pin/Hide toggles, inline edit with `(edited by admin)` tagging, photo management, and filters), typed CRUD forms, deferred Cloudinary photo uploads, confirmation dialogs, toast animations, and MongoDB + PostgreSQL audit logs.
- **Built-In Web Analytics:** Umami/GA-style cookieless pageview tracking across public and admin routes stored in indexed MongoDB (`analytics_events`), with visitor IP resolution, traffic charts, top pages, referrers, devices, browsers, OS, and recent visit logs in `/admin`.
- **Zero-Trust Backend Security:** The Rust Axum API rejects direct curl/Postman/untrusted calls via HMAC-SHA256 body/path signatures, `X-Internal-Secret`, `X-Client-Id`, ±60s timestamp checks, anti-replay nonces, multi-origin CORS, and per-client rate limiting.
- **Anti-Spam Contact Pipeline:** Multi-layer rate limiter (per-IP cooldown & window, per-email window, duplicate suppression, global burst shield), honeypot trap, human fill-time check, MongoDB persistence, and editorial Brevo dual emails.

---

## Tech Stack (Verified from Manifests)

| Layer | Technologies |
| --- | --- |
| **Client** | Next.js 16.5.3, React 19, TypeScript 5.8, Tailwind CSS v4, Framer Motion (`LazyMotion`), Lucide React, Zod 4, Bun |
| **Auth & RBAC** | NextAuth.js v5 (Credentials + Google & GitHub OAuth), Prisma ORM 6, Supabase PostgreSQL (`portfolio_auth` schema with RLS), bcryptjs |
| **Backend API** | Rust (Axum 0.8), Tokio, Tower HTTP, Serde, Reqwest (`rustls-tls`), HMAC-SHA256, MongoDB Driver 3 |
| **Services & Ops** | MongoDB, Cloudinary, Brevo, Vercel (Client), Render + Docker (Rust Server), GitHub Actions CI/CD, Faber MCP |
| **Testing** | Vitest, Testing Library, Playwright, Cargo Test |

---

## Local Development Setup

### Prerequisites
- **Bun** `>= 1.1` and **Node.js** `>= 20`
- **Rust** toolchain (`cargo`, `rustc`) — optionally `cargo install cargo-watch` for auto-reload
- **MongoDB** URI, **Supabase PostgreSQL** connection strings, **Cloudinary**, and **Brevo** credentials

### 1. Configure Environment Variables
Copy the example files and fill in your credentials (never commit `.env` files):

```bash
cp client/.env.example client/.env
cp server/.env.example server/.env
```

Ensure `TRUSTED_CLIENT_ID`, `INTERNAL_API_SECRET` (32+ chars), and `INTERNAL_HMAC_SECRET` (32+ chars) match identically between `client/.env` and `server/.env`. For local development, set `RUST_API_BASE_URL=http://127.0.0.1:8080` in `client/.env`.

### 2. Initialize Databases & Seeds

```bash
# Client: push Prisma schema to Supabase (portfolio_auth) & seed admin roles
cd client
bun install
bun run db:generate
bun run db:push
bun run db:seed

# Server: seed MongoDB collections & indexes
cd ../server
cargo run --bin seed-portfolio
```

### 3. Run Client & Server Locally

**Windows (PowerShell):**
```powershell
.\scripts\run-local.ps1
```

**macOS / Linux:**
```bash
./scripts/run-local.sh
```

Or run them separately:
- Client: `cd client && bun run dev` (`http://localhost:3000`)
- Server: `cd server && cargo run --bin portfolio-server` (`http://127.0.0.1:8080`)

---

## Running Tests & Formatting

```bash
# Client typecheck, Prettier check, and Vitest unit suite
cd client
bunx tsc --noEmit
bun run format:check
bun run test

# Rust server security & validation tests
cd ../server
cargo test
```

---

## Deployment

See [docs/DeploymentAndCiCd.md](./docs/DeploymentAndCiCd.md) for the complete **Vercel** (client), **Render + Docker** (Rust server), and **GitHub Actions CI/CD** setup checklist.

---

## Community & Policies

- [Contributing Guide](./CONTRIBUTING.md)
- [Code of Conduct](./CODE_OF_CONDUCT.md)
- [Security Policy](./SECURITY.md)
- [MIT License](./LICENSE)
