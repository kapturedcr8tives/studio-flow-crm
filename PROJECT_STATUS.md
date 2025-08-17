# Project Status — Studio Flow CRM

As of: 2025-08-17

## Overview
- __Type__: CRM + Invoicing (React SPA + Node/Express API)
- __Frontend__: Vite + React + TypeScript + Tailwind + shadcn-ui
- __Backend__: Node 18+, Express, optional Postgres (`pg`), Stripe, Mpesa placeholders
- __Repo structure__:
  - Frontend root (Vite app): `src/`, `index.html`, `package.json`
  - Backend API server: `server/` with `index.js`, DB client/migrations under `server/db/`
  - Supabase config present: `supabase/config.toml` (not actively wired-in from UI/server)

## Frontend Status
- __Pages__ (`src/pages/`):
  - `Index.tsx` — Landing/dashboard entry
  - `Login.tsx` — Auth UI (client-only)
  - `Clients.tsx`, `ClientDetail.tsx` — Client list/detail
  - `Projects.tsx`, `ProjectDetail.tsx` — Project pipeline + detailed view
  - `Invoices.tsx`, `InvoiceCreate.tsx`, `InvoiceBuilder.tsx`, `ShareInvoice.tsx` — Invoices lifecycle & share
  - `Assets.tsx` — Asset management
  - `Settings.tsx` — Preferences/config
  - `NotFound.tsx` — 404
- __Components__ of note:
  - Invoices: `components/invoices/*` (`InvoiceForm`, `TemplatePicker`, `BrandingForm`, `CurrencyTaxForm`)
  - Projects: `components/projects/*` (`ProjectCard`, `ProjectForm`, `ContractUploadDialog`)
  - Dashboard: `components/dashboard/*` (KPIs, pipeline, activity)
  - Layout/UI: `components/layout/*`, `components/ui/*`
- __Routing__: `react-router-dom@^6` (see `src/App.tsx`)
- __State/Data__: Local state + React Query present (`@tanstack/react-query`) but check usage per page

## Backend Status
- __Entry__: `server/index.js`
- __Server__: Express with CORS, Morgan, JSON body parsing
- __Database__: Optional Postgres via `server/db/client.js` (flagged by `hasDB`)
  - If `DATABASE_URL` not set, uses in-memory arrays for entities
- __Payments__:
  - Stripe checkout: `/api/payments/stripe/checkout` (requires `STRIPE_SECRET_KEY` for real sessions)
  - Stripe webhook: `/api/webhooks/stripe` (raw body; requires `STRIPE_WEBHOOK_SECRET` to verify)
  - Mpesa STK Push: `/api/payments/mpesa/stkpush` (placeholders without credentials)
  - Mpesa webhook: `/api/webhooks/mpesa`
- __AI__ (optional via OpenAI):
  - Semantic search: `GET /api/ai/semantic-search`
  - Summarize text: `POST /api/ai/summarize`
- __Invoices__:
  - `GET /api/invoices`
  - `POST /api/invoices`
  - `PATCH /api/invoices/:id`
  - Share links: `POST /api/invoices/:id/share`, `GET /api/share/:token`, `POST /api/share/:token/view`
  - Reminder poller: console logs overdue reminders every minute
- __CPQ-lite__:
  - Products: `GET/POST /api/products`, `PATCH /api/products/:id`
  - Price rules: `GET/POST /api/price-rules`, `PATCH /api/price-rules/:id`
- __Branding/Templates__:
  - `GET/POST /api/branding-profiles`, `GET /api/templates`
- __Health__:
  - `GET /api/health`

## Environment & Configuration
- Sample env: `server/.env.example`
  - __Database__: `DATABASE_URL=postgres://user:password@localhost:5432/studioflow`
  - __Stripe__: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`
  - __Mpesa__: `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, `MPESA_SHORTCODE`, `MPESA_PASSKEY`, `MPESA_ENV`
  - __Public URL__: `PUBLIC_URL` (for webhook callbacks)
  - __AI__: `OPENAI_API_KEY`, `OPENAI_EMBED_MODEL`, `OPENAI_SUMMARY_MODEL`
- Behavior:
  - If DB env vars are missing, API falls back to in-memory stores
  - If Stripe/Mpesa/AI vars are missing, endpoints return placeholders or 503s where noted

## How to Run
- __Frontend__ (root):
  - Install: `npm i`
  - Dev: `npm run dev` (Vite)
- __Backend__ (`server/`):
  - Install: `npm i`
  - Dev/Start: `npm run dev` or `npm start`
  - Migrations (if DB used): `npm run migrate`

## Current Capabilities
- __Implemented__:
  - Client/project management UI
  - Invoice creation, template selection, branding, currency/tax, public share links
  - Basic CPQ (products, price rules)
  - Payments integration scaffolding (Stripe, Mpesa)
  - Optional AI summarization and semantic search (requires OpenAI + Postgres pgvector)
- __Storage modes__:
  - In-memory by default; Postgres supported when `DATABASE_URL` configured

## Gaps / Risks
- __Auth__: No secure server-side auth wired; `Login.tsx` is client-only
- __Persistence__: In-memory mode loses data on restart; ensure Postgres is configured for production
- __Webhooks__: Stripe requires raw body; hosting/proxy must not pre-parse JSON for that route
- __Mpesa__: Placeholder behavior without credentials; callback URL must be public and reachable
- __AI__: Requires OpenAI key and embeddings table with `pgvector`; migrations must include `embeddings` schema
- __Validation__: Limited request validation on server; consider `zod` schemas server-side

## Suggested Next Steps
- __Database__:
  - Finalize migrations for all entities (invoices, items, products, price_rules, templates, branding_profiles, embeddings, payments, audit_logs)
  - Enable `hasDB` path by configuring `DATABASE_URL`; verify all CRUD flows end-to-end
- __Auth & Users__:
  - Add authentication/authorization (e.g., JWT, Supabase Auth, or NextAuth w/ adapter)
- __Payments__:
  - Complete Stripe integration (webhook verification, error handling, receipt email)
  - Complete Mpesa flow (credentials, callbacks, status polling)
- __AI__:
  - Create embedding job for relevant entities; implement upsert on content changes
- __Observability__:
  - Add structured logs and monitoring; add request-level IDs and error boundaries
- __Testing__:
  - Add API integration tests and UI e2e (Playwright) for core flows

## References
- Frontend root: `package.json`
- Backend server: `server/index.js`, `server/package.json`
- Env template: `server/.env.example`
- UI components: `src/components/`
- Pages: `src/pages/`
