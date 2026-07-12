#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

if [[ -f "$ROOT_DIR/.env.deploy" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "$ROOT_DIR/.env.deploy"
  set +a
fi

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
    [[ "$value" == replace-with-* ]] ||
    [[ "$value" == "sb_publishable_your-key-here" ]]; then
    echo "Replace placeholder value for $name in .env.deploy before verifying webhooks." >&2
    exit 1
  fi
}

require_env SUPABASE_PROJECT_REF
require_env WEBHOOK_SIGNING_SECRET
reject_placeholder SUPABASE_PROJECT_REF
reject_placeholder WEBHOOK_SIGNING_SECRET

if [[ -n "${SUPABASE_FUNCTIONS_URL:-}" ]]; then
  reject_placeholder SUPABASE_FUNCTIONS_URL
fi

if [[ -n "${VITE_SUPABASE_PUBLISHABLE_KEY:-}" ]]; then
  reject_placeholder VITE_SUPABASE_PUBLISHABLE_KEY
elif [[ -n "${SUPABASE_PUBLISHABLE_KEY:-}" ]]; then
  reject_placeholder SUPABASE_PUBLISHABLE_KEY
fi

BASE_URL="${SUPABASE_FUNCTIONS_URL:-https://${SUPABASE_PROJECT_REF}.supabase.co/functions/v1}"
WEBHOOK_URL="${BASE_URL}/payment-webhook"

curl_headers=(
  --header "Content-Type: application/json"
)

if [[ -n "${VITE_SUPABASE_PUBLISHABLE_KEY:-}" ]]; then
  curl_headers+=(--header "apikey: ${VITE_SUPABASE_PUBLISHABLE_KEY}")
elif [[ -n "${SUPABASE_PUBLISHABLE_KEY:-}" ]]; then
  curl_headers+=(--header "apikey: ${SUPABASE_PUBLISHABLE_KEY}")
fi

assert_status() {
  local name="$1"
  local expected="$2"
  shift 2

  local actual
  actual="$(curl -sS -o /tmp/payment-webhook-response.json -w "%{http_code}" "$@")"

  if [[ "$actual" != "$expected" ]]; then
    echo "FAIL: $name expected $expected, got $actual" >&2
    cat /tmp/payment-webhook-response.json >&2
    exit 1
  fi

  echo "PASS: $name -> $actual"
}

assert_status \
  "missing signature" \
  "401" \
  --request POST "$WEBHOOK_URL" \
  "${curl_headers[@]}" \
  --data '{"type":"deposit","id":"00000000-0000-0000-0000-000000000000","status":"approved"}'

assert_status \
  "wrong signature" \
  "401" \
  --request POST "$WEBHOOK_URL" \
  "${curl_headers[@]}" \
  --header "x-webhook-signature: wrong-secret" \
  --data '{"type":"deposit","id":"00000000-0000-0000-0000-000000000000","status":"approved"}'

assert_status \
  "unsupported method" \
  "405" \
  --request GET "$WEBHOOK_URL" \
  "${curl_headers[@]}"

assert_status \
  "invalid type" \
  "400" \
  --request POST "$WEBHOOK_URL" \
  "${curl_headers[@]}" \
  --header "x-webhook-signature: ${WEBHOOK_SIGNING_SECRET}" \
  --data '{"type":"refund","id":"00000000-0000-0000-0000-000000000000","status":"approved"}'

assert_status \
  "invalid deposit status" \
  "400" \
  --request POST "$WEBHOOK_URL" \
  "${curl_headers[@]}" \
  --header "x-webhook-signature: ${WEBHOOK_SIGNING_SECRET}" \
  --data '{"type":"deposit","id":"00000000-0000-0000-0000-000000000000","status":"paid"}'

assert_status \
  "invalid withdrawal status" \
  "400" \
  --request POST "$WEBHOOK_URL" \
  "${curl_headers[@]}" \
  --header "x-webhook-signature: ${WEBHOOK_SIGNING_SECRET}" \
  --data '{"type":"withdrawal","id":"00000000-0000-0000-0000-000000000000","status":"expired"}'

cat <<'DONE'

Negative webhook tests passed.
Valid deposit/withdrawal update tests require real row IDs; use docs/payment-verification.md for those cases.
DONE
