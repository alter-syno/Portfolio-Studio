# Changelog

All notable changes to **Portfolio-Studio** (`https://www.jhonladines.top`) are documented in this file.

## [1.1.0] — 2027-01-01

### Added
- **Public `/stats` Analytics & GitHub Stats (`6e10416`, latest):**
  - Added privacy-safe public analytics page (`/stats`) accessible from the navbar `more` dropdown, showing all-time public pageviews, unique visitors, sessions, traffic over time, top public pages, and visitor countries (strictly excluding IP addresses, admin routes, and PII).
  - Integrated live server-side GitHub stats (`@alter-syno`) displaying public repositories, stars, forks, followers, yearly contributions, top languages, and top repositories.
  - Switched both public `/stats` and Admin Studio analytics to unified all-time (`all`) fetching without time-range fragmentation.
- **Custom Dual-Theme Editorial Web Favicons (`328fca7`, `8996107`, `c4b7484`):**
  - Added bespoke transparent Claude-inspired web favicons for every public route (`/`, `/about`, `/tech-stack`, `/projects`, `/content`, `/articles`, `/nextup`, `/contact`, `/stats`) tuned for crisp visibility on both dark and light browser tab themes.
- **Permanent `/home` Redirect (`8996107`):**
  - Added `/home` route issuing a permanent redirect to `/`.
- **Database-Driven SEO & Custom Domain (`960783f`):**
  - Upgraded root `generateMetadata()`, `RootLayout` JSON-LD (`Person`, `WebSite`, `knowsAbout`, `sameAs`), `/about` metadata, `/articles/[slug]` static params, and `/sitemap.xml` to pull live data directly from MongoDB.
  - Switched canonical site URL, NextAuth URL, GitHub homepage, and Vercel production deployment to `https://www.jhonladines.top`.

### Security
- **Admin Self-Destruct & Seeded Owner Lock (`6e10416`):**
  - Blocked disabling (`isActive: false`), role downgrading, or deleting both your own active admin session and the primary seeded `SUPER_ADMIN` account in both `AdminAuthService` and the Admin Studio Team modal/cards.

### Fixed
- **Mobile Layout & Overflow (`2a97759`, `6bc48b2`, `8996107`):**
  - Clipped horizontal overflow across `html`, `body`, and `<main>` on all pages.
  - Bounded `ContentCurves` and `SpeakingOrbits` to `inset-0 h-full w-full overflow-hidden` and converted `body` to a flex column (`min-h-screen flex-col`) so long mobile pages like `/content` never push blank space below the footer.
  - Centered Go and Rust logos on mobile on the `/nextup` page.
  - Aligned the navbar `more` dropdown button cleanly with all nav tabs across desktop and mobile.
- **Admin Analytics Envelope (`c7ecf23`):**
  - Wrapped `/api/admin/analytics` response in `{ data }` so Admin Studio Analytics loads live MongoDB traffic cleanly.

---

## [1.0.0] — 2026-12-31

### Added
- **Initial Full-Stack Editorial Portfolio Release (`fb30d8b`):**
  - **Next.js 15 Client (`client/`):** App Router, React 19, TypeScript 5.8, Tailwind CSS v4, optimized `LazyMotion` Framer Motion animations, draggable elastic-rope Claude mascot (`ClaudeRopePhysics`), load-only static images, bespoke Nano Banana editorial article covers, accurate layout-matched skeleton loaders (zero spinners), seasonal auto-expiring `NewYearModal`, and Vitest unit test suite (22 tests).
  - **Hidden Admin Studio (`/admin`):** `noindex` protected dashboard with NextAuth.js v5 (Credentials + Google OAuth), Supabase PostgreSQL `portfolio_auth` schema with Prisma ORM 6 + Row-Level Security (RLS), role-based permissions (`SUPER_ADMIN`, `EDITOR`, `VIEWER`), modular typed CRUD forms, deferred Cloudinary media uploads, confirmation dialogs, animated toasts, and MongoDB + Supabase audit logs.
  - **Rust Axum Backend (`server/`):** Layered OOP architecture (`Config`, `Cache`, `Models`, `Validators`, `Security`, `Repositories`, `Services`, `Controllers`, `Routes`, `Seeds`), MongoDB with 23+ concurrent indexes + 30s TTL bundle cache, zero-trust client-only guard (HMAC-SHA256, `X-Internal-Secret`, `X-Client-Id`, ±60s timestamp skew, anti-replay nonce, multi-origin CORS, rate limiting), built-in cookieless web analytics (`analytics_events` + 6 indexes), and Rust security/validation test suite (6 tests).
  - **Contact & Anti-Spam Pipeline:** `/contact` page backed by multi-layer `ContactRateLimiter` (IP cooldown & window, email window, duplicate suppression, global DDoS burst shield), honeypot trap, human fill-time check, MongoDB storage, and editorial Brevo dual emails.
  - **DevOps & Open-Source Hygiene:** GitHub Actions CI/CD workflows (`.github/workflows/ci.yml`, `.github/workflows/deploy.yml`), `server/Dockerfile`, `server/render.yaml`, `client/vercel.json`, `client/netlify.toml`, dual local runners (`scripts/run-local.ps1`, `scripts/run-local.sh`), `README.md`, `LICENSE` (MIT), `SECURITY.md`, `CODE_OF_CONDUCT.md`, and `CONTRIBUTING.md`.

### Fixed
- **Production Deployment Compatibility (`0ebe1b7`, `9d03d70`, `4d071dd`):**
  - Upgraded `next` to patched `15.5.31` for Vercel security compliance.
  - Updated `server/Dockerfile` to `rust:slim-bookworm` for `mongodb@3.11.0` compatibility.
  - Added explicit PascalCase `#[path = "Services"]` and `#[path = "Controllers"]` attributes in `server/src/lib.rs` for case-sensitive Linux Docker builds on Render.
