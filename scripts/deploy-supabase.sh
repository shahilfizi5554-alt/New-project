#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PATH="$HOME/.local/bin:$PATH"
export PATH

if [[ -f "$ROOT_DIR/.env.deploy" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "$ROOT_DIR/.env.deploy"
  set +a
fi

FUNCTIONS_WITH_JWT=(
  "admin-command"
  "admin-user-command"
  "wallet-command"
  "game-command"
)

FUNCTIONS_WITH_MANUAL_AUTH=(
  "health-check"
  "payment-webhook"
  "schedule-results"
)

require_cmd() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "Missing required command: $1" >&2
    exit 1
  fi
}

require_env() {
  local name="$1"
  if [[ -z "${!name:-}" ]]; then
    echo "Missing required environment variable: $name" >&2
    exit 1
  fi
}

reject_placeholder() {
  local name="$1"
  local value="${!name:-}"

  if [[ "$value" == *"your-project-ref"* ]] ||
    [[ "$value" == "your-service-role-key" ]] ||
    [[ "$value" == replace-with-* ]] ||
    [[ "$value" == *"password@aws-0-region"* ]]; then
    echo "Replace placeholder value for $name in .env.deploy before deploying." >&2
    exit 1
  fi
}

print_step() {
  printf '\n==> %s\n' "$1"
}

require_cmd supabase
require_env SUPABASE_PROJECT_REF
require_env SUPABASE_URL
require_env SUPABASE_SERVICE_ROLE_KEY
require_env WEBHOOK_SIGNING_SECRET
require_env SCHEDULER_SECRET
reject_placeholder SUPABASE_PROJECT_REF
reject_placeholder SUPABASE_URL
reject_placeholder SUPABASE_SERVICE_ROLE_KEY
reject_placeholder WEBHOOK_SIGNING_SECRET
reject_placeholder SCHEDULER_SECRET

cd "$ROOT_DIR"

print_step "Checking Supabase CLI"
supabase --version

print_step "Linking Supabase project"
supabase link --project-ref "$SUPABASE_PROJECT_REF"

if [[ "${APPLY_SCHEMA:-0}" == "1" ]]; then
  require_cmd psql
  require_env DATABASE_URL
  reject_placeholder DATABASE_URL
  print_step "Applying schema.sql through psql"
  psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$ROOT_DIR/schema.sql"
else
  print_step "Skipping schema.sql"
  echo "Set APPLY_SCHEMA=1 and DATABASE_URL to apply schema.sql from this script."
fi

print_step "Setting Supabase function secrets"
supabase secrets set \
  "SUPABASE_URL=$SUPABASE_URL" \
  "SUPABASE_SERVICE_ROLE_KEY=$SUPABASE_SERVICE_ROLE_KEY" \
  "WEBHOOK_SIGNING_SECRET=$WEBHOOK_SIGNING_SECRET" \
  "SCHEDULER_SECRET=$SCHEDULER_SECRET" \
  --project-ref "$SUPABASE_PROJECT_REF"

print_step "Deploying JWT-protected functions"
for function_name in "${FUNCTIONS_WITH_JWT[@]}"; do
  supabase functions deploy "$function_name" --project-ref "$SUPABASE_PROJECT_REF"
done

print_step "Deploying functions with manual authentication"
for function_name in "${FUNCTIONS_WITH_MANUAL_AUTH[@]}"; do
  supabase functions deploy "$function_name" --project-ref "$SUPABASE_PROJECT_REF" --no-verify-jwt
done

print_step "Listing deployed functions"
supabase functions list --project-ref "$SUPABASE_PROJECT_REF"

cat <<'DONE'

Deployment commands completed.

Next:
1. Set frontend host variables from .env.production.example.
2. Deploy the frontend.
3. Run docs/payment-verification.md.
4. Open /api-control and run production readiness checks.
DONE
