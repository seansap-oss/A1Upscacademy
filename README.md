# A1 Upsc Academy — Modular Coaching & SaaS Platform

**Current Build:** `Phase 5 · v5.0.0` (`2026-12-20 03:54 IST`)  
**Repository:** https://github.com/seansap-oss/A1Upscacademy

A sharp, editorial SaaS LMS built for the modern generation of **UPSC CSE**, **State PCS**, single teachers, and multi-branch hybrid coaching institutes — featuring **AI study tools**, **DRM watermarking**, **backend video hosting queue**, **Zoom live classes**, **Prelims CBT (+2 / -0.66)**, **Mains answer evaluation**, **daily current affairs**, and **installable PWA + Capacitor iOS/Android config**.

## Run Locally (Frontend + Phase 3 API)
```bash
npm install
# Terminal 1: Backend REST API (port 3001)
npm run server
# Terminal 2: Frontend Vite dev server (port 5173, proxies /api -> 3001)
npm run dev
```

## Production Build
```bash
npm run build
```

## Native iOS & Android Packaging (Capacitor)
```bash
npm install @capacitor/core @capacitor/cli @capacitor/ios @capacitor/android
npm run build
npx cap add ios && npx cap add android && npx cap sync
```

## Cloud Integrations (`.env`)
Copy `.env.example` to `.env` to activate:
- **Zoom Server-to-Server OAuth & Webhooks** (`server/integrations/zoom.mjs`)
- **Razorpay / Stripe Direct 0%-Commission Payments** (`server/integrations/payments.mjs`)
- **Gemini 2.5 Flash AI Study Studio** (`server/integrations/ai.mjs`)
- **Bunny Stream / Cloudflare Stream Video Hosting & DRM**
- **PostgreSQL / Supabase Multi-Tenant Schema** (`database/schema.sql`)

## Deployment (Docker / Render / Cloud)
- **Single-container Docker:** `docker build -t a1-upsc-academy . && docker run -p 3001:3001 a1-upsc-academy`
- **Full stack with PostgreSQL 16:** `docker compose up --build` (auto-applies `database/schema.sql`)
- **One-click Render blueprint:** `render.yaml`

## Security Features (Phase 4)
- `scrypt` per-user salted password hashing + HMAC-SHA256 session tokens
- Origin-allowlisted CORS + `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` headers
- Per-IP rate limiting on `/api/auth/login` and `/api/inquiries`
- Zoom & Razorpay HMAC webhook signature verifiers
- GitHub Actions CI build check (`.github/workflows/ci.yml`)
