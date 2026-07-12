# Security and Compliance

## Authentication

- Supabase Auth is the source of identity.
- Browser clients use publishable keys only.
- Service-role keys are restricted to Supabase Edge Functions and trusted backend contexts.
- Admin roles must be stored in `app_metadata`, not user-editable metadata.

## Authorization

- RLS is enabled on every exposed table.
- Admin-wide actions run through Edge Functions with role checks.
- Wallet mutations are server-side and audit logged.
- Views use `security_invoker = true` so underlying RLS still applies.

## Wallet Safety

- Wallet balances are held in `account_balances`.
- Movement is appended in `account_transactions`.
- Credits/debits should use the `wallet-command` Edge Function.
- Direct browser balance mutation is not part of the production path.

## AML/KYC Hooks

- KYC documents should be stored in private Supabase Storage buckets.
- Review decisions should create `audit_logs` records.
- High-risk withdrawals should be held through `withdrawals.status = 'held'`.

## Payments

- Payment provider callbacks must use signed webhooks.
- Payment state changes should be idempotent.
- Provider references must be masked in UI when not needed.

## Rate Limiting

- Public and admin Edge Functions should apply gateway or provider rate limits.
- High-risk commands should require audit reasons and, where appropriate, dual approval.

## Gaming Fairness

- RTP and house edge are certified metadata.
- Round scheduling is auditable.
- The admin UI may pause/review games and monitor variance.
- Hidden manipulation of individual outcomes is not part of this platform.

