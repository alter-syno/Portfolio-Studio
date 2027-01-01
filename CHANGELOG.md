# Changelog

All notable changes to **Portfolio-Studio** (`https://www.jhonladines.top`) are documented in this file.

## [1.3.0] — 2027-01-01

### Added
- **Services (`/services`) & Guestbook (`/guestbook`) Full-Stack Features:**
  - **Rust Axum + MongoDB Backend:** Added `ServiceOfferingDoc` and `GuestbookEntryDoc` models, `CommunityValidator.rs`, `PortfolioCommunityService.rs`, `PortfolioCommunityController.rs`, indexed `services` and `guestbook_entries` collections, bundle integration, `/api/v1/services` + `/api/v1/guestbook` CRUD endpoints, and JSON seed data in `PortfolioSeedData.json`.
  - **Public `/services` Page:** Editorial availability bar, 4 database-backed service cards (deliverables, turnaround, ideal-for, direct CTA pre-filling `/contact?subject=...`), 3-step process strip, accurate `ServicesPageSkeleton` with decorative elements, full SEO + JSON-LD (`CollectionPage` + `BreadcrumbList`), custom transparent Nano Banana `/icons/services.png` favicon, and Nano Banana `/og/services.png` (`1200×630`).
  - **Public `/guestbook` Page & OAuth API (`/api/guestbook`, `/api/guestbook/profile`, `/api/guestbook/upload`, `/api/guestbook/[id]`, `/api/guestbook/[id]/react`):** Google + GitHub OAuth (also enabled on `/admin/login`) with strict `GUEST` vs. Admin session isolation, reusable bottom-right circular chat overlay (`FloatingOverlay.tsx` with solid opaque mobile/desktop surface), auto-generated unique non-removable `@username` + optional website configurable in Profile Settings (`GuestbookSettingsForm.tsx`, backed by MongoDB `guestbook_profiles` with tooltips and confirmation dialogs), up to 5 Cloudinary-optimized images per note (`f_auto,q_auto:eco,w_960,c_limit`) with Instagram-style swipeable `ImageCarousel` and full-screen `ImageLightboxModal`, `(edited)` and `(edited by admin)` indicators, automatic Google/GitHub avatar sync across existing notes, compact responsive 4-per-page pagination (`PaginationBar.tsx`) with matching `GuestbookFeedSkeleton`, animated editorial toasts (`ToastProvider`), confirmation dialogs, admin-pinned notes, heart reactions, rate limiting, full SEO + JSON-LD, custom transparent Nano Banana `/icons/guestbook.png` favicon, and Nano Banana `/og/guestbook.png` (`1200×630`).
  - **Admin Studio & Navigation Integration:** Redesigned Admin Guestbook (`AdminGuestbookPanel` + `AdminGuestbookCard`) to mirror the public wall layout with live post previews, swipeable photo carousels, `All`/`Pinned`/`Hidden` filters, quick Pin/Hide toggles, and inline editing with `(edited by admin)` tracking; added `services` and `guestbook` tabs to both the public navbar `more` dropdown and Admin Studio, updated `/sitemap.xml`, and added `CommunityValidator.test.ts` unit tests.

---

## [1.2.0] — 2027-01-01

### Upgraded
- **Next.js 16.5.3 Upgrade:** Upgraded `client` from Next.js `15.5.31` to latest **Next.js `16.5.3`**, verified with `tsc --noEmit` and full Vitest suite, and updated version details across `README.md`, `about/page.tsx`, and GitHub repository metadata.

### Added
- **ATS-Friendly 1-Page CV (`public/Jhon-Ladines-CV.pdf`):** Generated a crisp, single-column, selectable-text ATS-friendly CV PDF grounded strictly in verified portfolio experience, projects, skills, and education, and wired it across `Profile.ts`, `PortfolioSeedData.json`, and live MongoDB `profile.cvUrl`.
- **Bespoke Nano Banana OG Cards & Site-Wide Structured SEO (`Config/SeoHelpers.ts`):**
  - Generated custom `1200×630` anti-slop archival editorial Open Graph preview images for `/stats` (`/og/stats.png`), `/contact` (`/og/contact.png`), and refreshed `/nextup` (`/og/nextup.png?v=2`).
  - Added centralized `buildPageMetadata`, `BreadcrumbList`, and `schema.org` page JSON-LD (`ProfilePage`, `CollectionPage`, `ContactPage`, `Blog`, `WebPage`, `ItemList`) backed by live MongoDB data across all public routes.
- **Reusable Editorial `<Tooltip>` Component (`UI/Common/Tooltip.tsx`):** Added custom styled tooltips with keyboard focus and edge-aware alignment across the GitHub contribution grid, traffic chart buckets, and footer social links.
- **Footer Top Gradient Fade:** Added a smooth top fade blending the mountain ridge artwork into the dark solid footer bar in `Footer.tsx`.
- **Full Country Name Resolution (`CountryFormatter.ts`):** Converted ISO-2 country codes (`PH` → `Philippines`, `US` → `United States`, etc.) in both public `/stats` Visitor Countries and Admin Studio Locations, backed by unit tests.
- **Responsive GitHub Contribution Grid & Mobile Repo Pagination (`d004f00`, `61043d5`):**
  - Full-width 53-week GitHub contribution square-tile calendar on desktop and scroll-free compact 20-week calendar on mobile, with matching responsive skeletons keeping decorative lines/stars/plants visible.
  - Paginated Top Public Repositories at 5 per page on mobile view only.
  - Refreshed `/stats` header copy to friendly, non-technical language (`07 / SITE STATS` / `Numbers & activity`) and removed the eyebrow star icon.

### Changed
- **Compact Responsive Brevo Email Templates:** Redesigned `BrevoEmailService.ts` (Admin Invite + Contact Inquiry + Contact Confirmation) with compact `440px` editorial cards, mobile `@media (max-width: 480px)` stacking rules, and the portfolio's home starburst (`home.png`) and botanical sprig (`about.png`) icons.
- **Claude Mascot Hanging Rope Visibility:** Switched `<main>` in `layout.tsx` from `overflow-clip` to `overflow-x-clip` so the hanging mascot string remains fully visible up to the top edge behind the navbar.
- **Code Modularization & Hygiene:** Split `AdminAuthService.ts` helpers into `AdminAuthHelpers.ts` and `AdminUsersPanel.tsx` requests into `TeamMemberApi.ts` so every `.ts`/`.tsx`/`.rs` source file stays strictly under 300 lines with zero comments and full Prettier formatting.

---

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
