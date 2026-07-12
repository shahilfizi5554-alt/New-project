# MyApp

A React, TypeScript, Tailwind CSS, ApexCharts, and Supabase-ready gaming platform admin scaffold.

## Features

- Login and registration screens
- Protected dashboard, profile, settings, and 404 routes
- User management, balance, transaction, and activity log screens
- Security center, API control, and game fairness monitoring screens
- Agent panel, payments, gift codes, games, promotions, and reports modules
- ApexCharts revenue dashboard
- Responsive sidebar and navbar
- Supabase Auth-backed login and registration
- Supabase helpers for Auth, profiles, settings, API, and Realtime
- RLS-ready `schema.sql` with explicit grants for browser access
- Docker build for static production hosting
- Admin API client scaffold that keeps privileged secrets server-side
- Vercel SPA routing config
- Supabase Edge Function stubs for admin commands, payment webhooks, and result scheduling
- Dedicated Wallet System and Admin Tools modules

## Project Structure

```text
src/
  components/
  hooks/
  lib/
  pages/
  services/
schema.sql
seed.sql
query_functions.sql
Dockerfile
docker-compose.yml
vercel.json
supabase/functions/
docs/ARCHITECTURE.md
docs/PASTED_SCAFFOLD_MAPPING.md
docs/security-compliance.md
config/roles.json
```

## Environment

Copy `.env.example` to `.env` and add real Supabase values before using auth:

```bash
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your-key-here
# Optional when using separate HTTPS backends instead of Supabase APIs directly:
# VITE_API_URL=https://api.example.com
# VITE_ADMIN_API_URL=https://admin-api.example.com
```

Without those values, login and registration stay disabled and protected routes redirect to `/login`.

## Run

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Deploy

Frontend on Vercel:

```bash
npm run build
```

Use `vercel.json` for SPA rewrites.

## Database

Run `schema.sql` in the Supabase SQL Editor before using the live Supabase mode. The schema references `auth.users`, enables RLS, and grants access only to the authenticated role for profile and settings rows owned by the current user.

`seed.sql` is safe to run, but it only inserts sample rows if the matching demo user already exists in Supabase Auth.

The schema includes users/profiles, wallets, transactions, deposits, withdrawals, bets, games, game results, agents, commissions, gift codes, notifications, platform settings, audit logs, and API keys.

`query_functions.sql` adds admin-facing reporting views for wallet, payment, and game overview data.

## Admin API

The browser app only stores a public API base URL. Sensitive keys such as `ADMIN_API_SECRET` and `WEBHOOK_SIGNING_SECRET` belong on a backend API, never in `VITE_` variables.

The intended backend shape is:

- `GET /health` for connection status
- `POST /admin/commands` for audited operations like maintenance mode, withdrawal freeze, catalog sync, and webhook rotation
- `POST /wallet-command` for audited wallet create/credit/debit/freeze operations
- Server-side authorization checks for every command
- Signed webhooks for platform events

## Gaming Controls

The admin panel includes fairness monitoring for observed win-rate, published RTP, variance alerts, pause/resume controls, limits, and audit posture. It does not include hidden outcome manipulation controls.

See `docs/ARCHITECTURE.md` for the full phased build plan.

## Pasted Scaffold Mapping

The backend/deployment scaffold from the pasted text is mapped in `docs/PASTED_SCAFFOLD_MAPPING.md`.
