# Deployment & CI/CD Guide

This portfolio uses a split production architecture:

- **Client (`client/`)**: Hosted on **Vercel** (`client/vercel.json`)
- **Server (`server/`)**: Hosted on **Render** using Docker (`server/Dockerfile` + `server/render.yaml`)
- **CI/CD**: GitHub Actions in `.github/workflows/ci.yml` and `.github/workflows/deploy.yml`

## 1. Required GitHub Repository Secrets

Add these under **GitHub → Settings → Secrets and variables → Actions**:

| Secret | Used By | Purpose |
| --- | --- | --- |
| `VERCEL_TOKEN` | `deploy.yml` | Vercel API token for production deploys |
| `VERCEL_ORG_ID` | `deploy.yml` | Vercel team/personal organization ID |
| `VERCEL_PROJECT_ID` | `deploy.yml` | Vercel project ID for `client/` |
| `RENDER_DEPLOY_HOOK_URL` | `deploy.yml` | Render Deploy Hook URL for `server/` |

## 2. Production Environment Variables

### Render (`server/`)
- `HOST=0.0.0.0`
- `PORT=8080`
- `ALLOWED_CLIENT_ORIGIN=https://jhonladines.top,https://www.jhonladines.top,https://jhonladines.vercel.app`
- `TRUSTED_CLIENT_ID` (must match `client` exactly)
- `INTERNAL_API_SECRET` (must match `client` exactly, 32+ chars)
- `INTERNAL_HMAC_SECRET` (must match `client` exactly, 32+ chars)
- `MONGODB_URI`, `MONGODB_DB_NAME`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

### Vercel (`client/`)
- `NEXT_PUBLIC_SITE_URL=https://www.jhonladines.top`
- `NEXTAUTH_URL=https://www.jhonladines.top`
- `NEXTAUTH_SECRET`, `AUTH_SECRET`
- `GOOGLE_CLOUD_CLIENT_ID`, `GOOGLE_CLOUD_SECRET`
- `RUST_API_BASE_URL=https://altersynoapi.onrender.com`
- `TRUSTED_CLIENT_ID`, `INTERNAL_API_SECRET`, `INTERNAL_HMAC_SECRET` (must match Render)
- `ALLOWED_CLIENT_ORIGIN=https://jhonladines.top,https://www.jhonladines.top,https://jhonladines.vercel.app`
- `DATABASE_URL`, `DIRECT_URL` (Supabase PostgreSQL)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME`
