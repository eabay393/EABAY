# EABAY — Production Deployment Guide

EABAY is a full-stack React 19 + Vite + TypeScript frontend and Express 4 backend (`server.ts` → `dist/server.cjs`) using **Firebase Authentication & Firestore** for user accounts and application data, **Cloudflare R2** as the primary file storage system, and **SQLite** (`node:sqlite`, Node.js 22+) for server-side orders, payment records, and file metadata.

## Requirements
- **Node.js >= 22.0.0** (or deploy using the included `Dockerfile`)
- A **Firebase** project (Authentication + Firestore)
- A **Cloudflare R2** bucket + S3 API Token (for production file uploads)

## Quick Start (Build & Run)
```bash
npm ci
npm run build
npm start
```
The server listens on `0.0.0.0:${PORT:-3000}`.

## 1. Firebase Setup Checklist
1. Open **Firebase Console → Authentication → Sign-in method** and enable:
   - **Email/Password**
   - **Google** (optional, enabled by default in AI Studio)
2. Open **Firebase Console → Authentication → Settings → Authorized domains** and add your production domain(s) (e.g., `your-domain.com`, `www.your-domain.com`).
3. Set `FIREBASE_PROJECT_ID` and `ADMIN_EMAILS` on your server (plus optional `VITE_FIREBASE_*` overrides if deploying to a different Firebase project than `firebase-applet-config.json`).
4. Review and tighten `firestore.rules` before going live at scale.

> **Security:** Never place Firebase service account JSON keys or Cloudflare R2 secrets in frontend code or `VITE_*` variables. Backend routes verify Firebase ID tokens using Google's public RS256 certificates (`server/security.ts`) with no service account key required.

## 2. Cloudflare R2 Setup Checklist
1. In the **Cloudflare Dashboard → R2**, create a bucket (e.g. `eabay-media`) and optionally a second private bucket (e.g. `eabay-private`).
2. Under **R2 → Manage R2 API Tokens**, create an API token with **Object Read & Write** permissions scoped to your bucket(s).
3. Configure public access (custom domain or `r2.dev` subdomain) on your public bucket and set `R2_PUBLIC_URL` (no trailing slash). Leave your private bucket **private** — EABAY serves private files via short-lived presigned URLs (`GET`).
4. Add these **server-side** environment variables (never expose them to the browser):
   - `R2_ACCOUNT_ID`
   - `R2_ACCESS_KEY_ID`
   - `R2_SECRET_ACCESS_KEY`
   - `R2_BUCKET_NAME`
   - `R2_PRIVATE_BUCKET_NAME` (optional)
   - `R2_PUBLIC_URL` (optional)
5. Optional: if using direct browser-to-R2 presigned `PUT` uploads (`/api/storage/presign-upload`), configure a CORS policy on the R2 bucket allowing `PUT`/`GET` from your `APP_URL` domain. Standard multipart uploads through `/api/storage/upload` work with zero R2 CORS setup.

## 3. Hosting Platforms
Recommended: **Google Cloud Run**, **Render**, **Railway**, or **Fly.io** (supports Docker / Node 22 + persistent disk volumes for `LOCAL_DATA_DIR`).
- Mount a **persistent disk** at `LOCAL_DATA_DIR` (e.g. `/app/.local-data`) so `eabay.sqlite` persists across redeploys.
- Set `NODE_ENV=production`, `ALLOW_LOCAL_AUTH=false`, `ALLOW_LOCAL_STORAGE_FALLBACK=false`, `APP_URL`, `CORS_ORIGINS`, and `LOCAL_FILE_SIGNING_SECRET`.
- See `.env.example` for the full list of variables.

## 4. Storage & Database Notes
- **Cloudflare R2** stores all actual uploaded files (profile pictures, product images, banners, receipts, KYC documents, printing files).
- **Firebase Firestore** stores user profiles, shops, products, restaurants, hotels, bookings, orders, notifications, and reviews.
- **SQLite** (`LOCAL_DATA_DIR/eabay.sqlite`) stores server-side order pricing snapshots, payment transactions/webhooks, and R2 file metadata records.
