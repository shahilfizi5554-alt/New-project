# Payment Verification Matrix

Run these checks after deploying the Supabase functions and applying `schema.sql`.

The negative webhook cases can be run with:

```bash
bash scripts/verify-payment-webhook.sh
```

By default, the helper targets the deployed project URL derived from
`SUPABASE_PROJECT_REF`. To test a local function runtime instead, set
`SUPABASE_FUNCTIONS_URL` to the local functions endpoint before running it.

## Webhook Security

| Case | Request | Expected |
| --- | --- | --- |
| Missing signature | `POST payment-webhook` without `x-webhook-signature` | `401 Invalid signature` |
| Wrong signature | `POST payment-webhook` with an incorrect signature | `401 Invalid signature` |
| Unsupported method | `GET payment-webhook` | `405 Method not allowed` |
| Invalid type | Body with `type: "refund"` | `400 Invalid payment type` |
| Invalid deposit status | Body with `type: "deposit"` and `status: "paid"` | `400 Invalid payment status` |
| Invalid withdrawal status | Body with `type: "withdrawal"` and `status: "expired"` | `400 Invalid payment status` |
| Valid deposit update | Signed body with `type: "deposit"` and `status: "approved"` | `200`, row status updated, audit log created |
| Valid withdrawal update | Signed body with `type: "withdrawal"` and `status: "paid"` | `200`, row status updated, audit log created |

## Admin Panel

| Case | Location | Expected |
| --- | --- | --- |
| Demo mode | `/payments` without Supabase env values | Demo payment rows visible |
| Live mode | `/payments` with Supabase env values and admin session | Deposits and withdrawals load from Supabase |
| Missing finance/admin RLS | `/payments` with insufficient role | Error banner shows the Supabase policy failure |
| CSV export | `/payments` with rows visible | CSV includes request id, user id, type, amount, status, reference, risk, and created time |

## Audit Checks

- `payment.webhook.deposit` is written after accepted deposit callbacks.
- `payment.webhook.withdrawal` is written after accepted withdrawal callbacks.
- Failed signature and invalid payload requests must not update payment rows.
- Provider references must be stored in `provider_reference` for deposits and `payout_reference` for withdrawals.
