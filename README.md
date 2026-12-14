# Dehqan Farms Storefront

An animated, bilingual (EN/AR) e-commerce storefront for **Dehqan Farms Export**: Afghan raisins, dried fruit, nuts, saffron, honey and Shilajit. Built with Next.js, Supabase and GSAP ScrollTrigger.

[![Live site](https://img.shields.io/badge/live-dehqan.alaqsa.tech-2ea44f)](https://dehqan.alaqsa.tech/)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-3ECF8E?logo=supabase&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-ScrollTrigger-88CE02?logo=greensock&logoColor=black)
![Last commit](https://img.shields.io/github/last-commit/Syf-Almjd/dehqan-animated)

Product content, Arabic copy and photography come from the company's export catalogue (`docs/Dehqan_Farms_Export_Catalogue_EN-AR_SAYED.pdf`).

> **Note:** the catalogue contains no prices, so prices and stock in the seed data are placeholders. Set real values in `/admin` or in `src/lib/data.ts` before seeding.

## What it does

A complete storefront with cart, checkout, customer accounts and an admin dashboard, plus a wholesale quote flow for export buyers. Motion is a core part of the design: a pinned GSAP "ticker-tape" sentence on the landing page, scroll reveals, tilt cards, magnetic buttons and Lenis smooth scrolling.

## Features

- **Storefront:** animated landing page (GSAP scroll-pinned ticker in `src/components/Ticker.tsx`, review marquee), shop with category / price / stock / sale filters and sorting, instant search palette (Cmd/Ctrl+K), product pages with gallery, hover magnifier and product video, ratings and reviews, recently viewed.
- **Bilingual content:** English and Arabic copy for the company and product content (`src/lib/content.ts`, `src/lib/data.ts`).
- **Cart:** slide-out drawer, fly-to-cart animation, quick add, free-shipping meter, wishlist (persisted on the device).
- **Wholesale:** `/wholesale` request-a-quote form stored in the `inquiries` table, WhatsApp / email links, downloadable catalogue PDF.
- **Checkout:** coupon codes, server-verified prices and stock, order tracking timeline, order and inquiry notification emails via SMTP (nodemailer, configured for Brevo).
- **Accounts:** sign up / sign in, order history, profile editing.
- **Admin (`/admin`):** dashboard, product CRUD, order status, coupons.
- **SEO:** metadata, product JSON-LD, `sitemap.xml`, `robots.txt`, web manifest.

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Server Actions, `proxy.ts`), React 19, TypeScript |
| Backend / data | Supabase (Postgres, Auth, Row Level Security) |
| Styling | Tailwind CSS 4 |
| Motion | GSAP + ScrollTrigger, Lenis |
| State | Zustand (cart, wishlist, checkout, UI) |
| Email | nodemailer (SMTP) |

## Architecture

```mermaid
flowchart LR
    Browser["Browser (React 19 + GSAP)"] -->|"pages, Server Actions"| Next["Next.js App Router"]
    Next -->|"proxy.ts: session refresh, route guard"| Auth["Supabase Auth"]
    Next -->|"queries via @supabase/ssr"| DB[("Supabase Postgres + RLS")]
    Next -->|"order / inquiry notifications"| SMTP["SMTP (Brevo)"]
    Browser -.->|"no env vars: built-in demo data"| Demo["src/lib/data.ts"]
```

Checkout never trusts cart prices sent by the browser:

```mermaid
sequenceDiagram
    participant U as Customer
    participant A as Server Action placeOrder
    participant D as Postgres place_order()
    U->>A: cart items, shipping, coupon code
    A->>D: rpc place_order(items, shipping, coupon)
    D->>D: re-read prices, stock, coupon discount
    D->>D: decrement stock, insert order and items atomically
    D-->>A: order id
    A-->>U: redirect to order tracking page
```

Key points:

- **Security:** Row Level Security on every table. Customers only see their own orders; only admins write the catalog. `proxy.ts` redirects unauthenticated users away from `/account`, `/checkout`, `/orders` and `/admin`.
- **Checkout:** the `place_order()` Postgres function re-reads prices, stock and coupon discounts, decrements stock and creates the order in one transaction.
- **Demo mode:** without Supabase env vars the storefront still runs on built-in demo data (browse and cart only; auth and checkout need Supabase).

## Project structure

```
src/
  app/            routes: products, cart, checkout, account, orders, wholesale, admin, api/search
    actions/      Server Actions (auth, checkout, admin, site)
  components/     UI: Hero, Ticker, ProductGallery, CartDrawer, SearchPalette, ...
  lib/            data, content, queries, email, format, supabase clients
  store/          Zustand stores (cart, checkout, wishlist, ui)
  proxy.ts        session refresh and protected routes
supabase/         schema.sql (re-runnable), seed.sql
scripts/          make-seed.ts (regenerates seed.sql)
docs/             source product catalogue (PDF)
```

## Getting started

Prerequisites: Node.js 20+ and npm. A Supabase project is needed for auth, checkout and admin.

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a Supabase project, then in the SQL Editor run `supabase/schema.sql` followed by `supabase/seed.sql`.
3. Create `.env.local` with your own project values (Settings, API):
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   NEXT_PUBLIC_SITE_URL=http://localhost:3000   # set to your domain in production
   # Optional, for order / inquiry notification emails:
   BREVO_SMTP_HOST=smtp-relay.brevo.com
   BREVO_SMTP_PORT=587
   BREVO_SMTP_USER=...
   BREVO_SMTP_KEY=...
   ```
4. Start the dev server:
   ```bash
   npm run dev
   ```
   Open http://localhost:3000.
5. Sign up on the site, then make yourself admin in the SQL Editor:
   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'you@example.com');
   ```
   Then open `/admin` to manage products, orders and coupons.

For quick testing, disable "Confirm email" in Supabase Auth settings.

Other scripts: `npm run build`, `npm start`, `npm run lint`. To regenerate the seed after editing demo data: `node --experimental-strip-types scripts/make-seed.ts > supabase/seed.sql`.

## Status and notes

- Orders are "pay on delivery". Online payments are not implemented; the natural extension point is Stripe Checkout in `src/app/actions/checkout.ts`, with a webhook setting status to `paid`.
- Shipping is free over RM 50, otherwise RM 5 (`src/lib/format.ts` and `place_order`).
- Prices and stock are placeholders (see note above).
- Product photography and company copy belong to Dehqan Farms Export and are included for this storefront only.

## Author

**Saif Almajd** - [github.com/Syf-Almjd](https://github.com/Syf-Almjd)
