# Production API and Admin Checklist

## Environment

- Set `VITE_ENVIRONMENT=production` in the frontend host.
- Set `VITE_SUPABASE_URL` to the Supabase project URL.
- Set `VITE_SUPABASE_PUBLISHABLE_KEY` to the browser-safe publishable key.
- Set `VITE_API_URL` only if browser data reads are served by a separate HTTPS backend.
- Set `VITE_ADMIN_API_URL` only if privileged admin commands are served by a separate HTTPS backend.
- Keep service-role keys, database passwords, webhook secrets, and admin API secrets out of all `VITE_*` variables.
- Use `docs/deployment-runbook.md` for the full Supabase deployment sequence.

## Supabase

- Install the Supabase CLI through a supported method and confirm `supabase --version` works before deployment. On macOS, prefer `brew install supabase/tap/supabase`. Do not use `npm install -g supabase-cli`.
- Run `schema.sql` before seed data so grants, RLS, views, and policies exist together.
- Keep RLS enabled on every exposed `public` table.
- Keep wallet writes behind `wallet-command`; do not update balances directly from browser code.
- Deploy these Edge Functions:
  - `health-check`
  - `admin-user-command`
  - `admin-command`
  - `game-command`
  - `wallet-command`
  - `payment-webhook`
  - `schedule-results`
- Use Supabase project secrets for `SUPABASE_SERVICE_ROLE_KEY`, `WEBHOOK_SIGNING_SECRET`, and `SCHEDULER_SECRET`.
- Keep platform JWT verification disabled for `health-check`, `payment-webhook`, and `schedule-results`; these functions perform manual public/secret validation.

## Admin Panel

- Open `/api-control` after deployment and run production readiness checks.
- A complete live setup should show passing checks for Supabase config, authenticated session, database/RLS probe, Edge Function health, public API URL, and admin API health. The public and Admin API checks pass as not required unless `VITE_API_URL` or `VITE_ADMIN_API_URL` point to separate backends.
- If the database probe fails with `42501`, check Data API grants and RLS policies together.
- If Edge Function health fails, redeploy `health-check` and confirm JWT/CORS settings.

## Gaming Controls

- Admins can configure published RTP/house-edge metadata, pause games, schedule rounds, and audit results.
- Do not add hidden controls that manipulate individual player outcomes or undisclosed win ratios.
- Keep result generation auditable with seed hashes, scheduled jobs, and immutable audit logs.

## Manual API Tests

- `GET /health` on the custom admin API should return `{ "status": "ok" }`.
- Supabase `health-check` should return `{ "status": "ok", "service": "admin-edge-health" }`.
- Payment webhook tests must include a valid provider signature.
- Run the payment webhook edge cases in `docs/payment-verification.md`.
- Wallet command tests must use an authenticated admin, finance, or super admin account.
