# SoilSense AI — Production Setup & Deployment Guide

This repository runs safely out of the box in **local Demo Mode** (using browser IndexedDB + rule-based screening) with zero credentials required. To connect real authentication, PostgreSQL persistence, private photo storage, and server-side Google Gemini AI, complete the steps below.

---

## 1. Prerequisites
- Node.js 18+ and npm
- A [Supabase](https://supabase.com/) project
- A [Google Gemini API key](https://aistudio.google.com/apikey) (stored **server-side only**)
- A [Vercel](https://vercel.com/) account (for frontend hosting)

---

## 2. Local Frontend Setup

```bash
npm install
cp .env.example .env.local
```

Edit `.env.local` with your public Supabase credentials:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
VITE_APP_ENV=development
```

> **Security rule:** Never put `GEMINI_API_KEY` or `SUPABASE_SERVICE_ROLE_KEY` in `.env.local` or any `VITE_` variable. Vite embeds every `VITE_` variable into the browser bundle.

Start the local dev server:

```bash
npm run dev
```

---

## 3. Supabase Database & Storage Setup

Review and apply the SQL migrations in `supabase/migrations/`:

1. `supabase/migrations/0001_initial_schema.sql` — tables, foreign keys, check constraints, indexes, signup profile trigger, and Row Level Security (RLS) policies.
2. `supabase/migrations/0002_storage_policies.sql` — private `plant-photos` bucket (`5 MB` limit, JPEG/PNG/WebP only) with per-user ownership policies.

Using Supabase CLI:

```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

Or paste each SQL file into the **Supabase Dashboard → SQL Editor** and run them in order.

---

## 4. Deploy Server-Side Gemini Edge Functions

Set your private Gemini secret in Supabase (never in the frontend):

```bash
supabase secrets set GEMINI_API_KEY=your_gemini_api_key
# Optional: override the default model (defaults to gemini-2.5-flash)
supabase secrets set GEMINI_MODEL=gemini-2.5-flash
```

Deploy all three Edge Functions:

```bash
supabase functions deploy soil-analysis
supabase functions deploy plant-diagnosis
supabase functions deploy ai-assistant
```

All three functions require a valid Supabase Auth JWT (`Authorization: Bearer ...`), validate input sizes/types, and return structured errors on rate limits or missing configuration.

---

## 5. Deploy Frontend to Vercel

`vercel.json` is already configured with SPA fallback rewrites so deep routes (`/crops`, `/gardens`, `/diagnosis`, etc.) work on browser refresh.

1. Import the repository into Vercel.
2. Set build command to `npm run build` and output directory to `dist`.
3. Add environment variables in Vercel Project Settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_APP_ENV=production`
4. Deploy.

---

## 6. Verification Commands

Run these locally before deploying:

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

---

## 7. Security Checklist Before Go-Live
- [ ] Confirm `GEMINI_API_KEY` is set only in Supabase secrets (never in `VITE_*`).
- [ ] Confirm RLS is enabled on every user-owned table in Supabase Dashboard.
- [ ] Confirm `plant-photos` bucket is marked **Private** (not Public).
- [ ] Enable Email Verification and configure Redirect URLs in Supabase Auth settings.
- [ ] Test two separate user accounts to confirm strict ownership isolation.
