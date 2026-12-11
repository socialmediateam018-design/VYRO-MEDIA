# VYRO MEDIA — Website & Admin Dashboard

Premium digital marketing agency website for **VYRO MEDIA** — *Strategy. Creativity. Growth.*

**Stack:** Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS 4 · Supabase (Postgres, Auth, Storage) · Vercel

## What's inside

- **Public site** (`/`): cinematic hero, services marquee, about, 12 services, why-choose-us, team, portfolio (with "coming soon" state), monthly pricing + strategy consultation, media gallery with lightbox, working contact form, footer, floating WhatsApp button.
- **Admin dashboard** (`/admin`): secure login, enquiries inbox (status, notes, search, CSV export), and editors for website text, contact & social links, services, packages, consultation, why-choose-us, team (photo upload), gallery, portfolio, SEO, and admin access.
- Every admin save updates the public site immediately (cache tag `site`).
- SEO: metadata, Open Graph image, JSON-LD, `sitemap.xml`, `robots.txt`.

## Design system

- Colours: `#0A0A0A` background, `#7C3AED` electric purple accent, `#A1A1AA` silver grey, white.
- Fonts (self-hosted, `src/fonts`): **Syne** (display), **Inter** (body), **Instrument Serif Italic** (accent words), **JetBrains Mono** (labels).
- Motion: one easing curve `cubic-bezier(0.22, 1, 0.36, 1)`; scroll reveals, hero word reveal, accent line-draw, strike-through, marquee, cursor spotlight, magnetic buttons, brand loader. All respect `prefers-reduced-motion`.

## Local development

```bash
cp .env.example .env.local   # fill in your Supabase URL + anon key
npm install
npm run dev
```

## Backend

The schema, RLS policies and storage bucket are in [`supabase/schema.sql`](supabase/schema.sql).

### Making someone an admin

1. Add their email to `admin_allowlist` (Supabase SQL editor, or **Admin access** in the dashboard once you're an admin).
2. They open `/admin` → **Create account** with that email, confirm the email, then sign in.

In Supabase → Authentication → URL Configuration, set the **Site URL** to your live domain so confirmation and password-reset emails link back to the site.

## Deploy

Pushing to `main` deploys automatically on Vercel. Required environment variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (optional: `NEXT_PUBLIC_SITE_URL` for a custom domain).
