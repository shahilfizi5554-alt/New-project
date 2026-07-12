# Deployment Runbook

This runbook deploys the Supabase backend and validates the production admin panel.

## Required Tools

- Supabase CLI installed through a supported method
- `psql` only if applying `schema.sql` from the deploy script
- Node runtime for frontend build checks

For this script, `supabase` must be available on `PATH`. On macOS, the simplest
global install path is Homebrew:

```bash
brew install supabase/tap/supabase
supabase --version
```

Do not use `npm install -g supabase-cli`. Current Supabase CLI docs do not
support global npm installation. If using `npx supabase` or a local dev
dependency instead, expose that binary on `PATH` before running the deploy
script.

## Required Credentials

Create a local `.env.deploy` from `.env.deploy.example`. Do not commit real values.

Required:

- `SUPABASE_PROJECT_REF`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `WEBHOOK_SIGNING_SECRET`
- `SCHEDULER_SECRET`

Optional:

- `DATABASE_URL` and `APPLY_SCHEMA=1` to apply `schema.sql` through `psql`
- `SUPABASE_PUBLISHABLE_KEY` for webhook verification requests
- `SUPABASE_FUNCTIONS_URL` for custom domains

Frontend hosting uses Vite variables, not Next.js variables:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `VITE_ENVIRONMENT=production`
- `VITE_API_URL` if using a separate public API
- `VITE_ADMIN_API_URL` if using a separate admin API

## Function Auth Model

JWT verification remains enabled for authenticated admin functions:

- `admin-command`
- `admin-user-command`
- `wallet-command`
- `game-command`

JWT verification is disabled at the Supabase gateway for functions that perform manual auth in the handler:

- `health-check`: public health probe
- `payment-webhook`: validates `x-webhook-signature`
- `schedule-results`: validates either an admin/operator JWT or `x-scheduler-secret`

This is encoded in `supabase/config.toml` and in `scripts/deploy-supabase.sh`.

## Deploy Backend

1. Install and authenticate the Supabase CLI.

```bash
supabase --version
supabase login
```

2. Create local deployment env.

```bash
cp .env.deploy.example .env.deploy
```

3. Fill `.env.deploy` with real values.

4. Deploy functions and secrets.

```bash
bash scripts/deploy-supabase.sh
```

5. To apply `schema.sql` during the same run, set these in `.env.deploy`:

```bash
APPLY_SCHEMA=1
DATABASE_URL=postgres://...
```

Then rerun:

```bash
bash scripts/deploy-supabase.sh
```

## Deploy Frontend

Use `.env.production.example` as the frontend host template. Do not expose service-role keys or server secrets as `VITE_*`.

Build check:

```bash
npm run build
```

If npm is unavailable in the local environment, run the local Vite binary after dependencies are installed:

```bash
./node_modules/.bin/vite build
```

## Verify

1. Run negative webhook tests:

```bash
bash scripts/verify-payment-webhook.sh
```

2. Run valid webhook tests manually with real deposit and withdrawal row IDs from `docs/payment-verification.md`.

3. Open `/api-control` in production and run readiness checks.

Expected live checks:

- Supabase config: pass
- Auth session: pass after admin login
- Database/RLS probe: pass for authorized admin
- Edge Function health: pass
- Public API URL: pass as not required unless `VITE_API_URL` points to a separate backend
- Admin API health: pass as not required unless `VITE_ADMIN_API_URL` points to a separate backend
- Wallet mutation safety: pass

4. Open `/payments`.

Expected:

- Demo rows only when Supabase env is missing
- Live deposit/withdrawal rows when Supabase env and admin role are valid
- RLS errors visible as an error banner for insufficient roles

## Rollback

- Frontend rollback: redeploy the previous frontend build.
- Function rollback: redeploy the previous function source.
- Schema rollback: use a reviewed SQL rollback. Do not run destructive reset commands against production.
