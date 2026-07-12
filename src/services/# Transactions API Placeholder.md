# Transactions API Placeholder

This project uses Supabase Edge Functions for production transaction mutations.

Recommended functions:

- `wallet-command` for wallet create/credit/debit/freeze
  - Example (JSON body): `{ "action":"adjust", "userId":"user-123", "amount":100, "type":"credit", "reason":"admin" }`

- `payment-webhook` for signed payment provider callbacks
  - Example: POST webhook with provider signature header; verify and call payment processing functions.

- `admin-command` for high-risk admin actions
  - Example (JSON body): `{ "action":"create_user","user":{ "email":"x@x.com", "username":"x" } }`

Required environment variables (examples):

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` (server-only, never exposed to browser)
- `SUPABASE_ANON_KEY` (browser-safe for client usage)
- `SUPABASE_FUNCTIONS_URL` (if using a separate functions domain)

Security

- Do not expose service-role keys or privileged wallet mutation endpoints directly in the React browser app.
- Keep functions that perform money mutations behind server-side execution and strict auth.

Links

- [Supabase Edge Functions](https://supabase.com/docs/guides/functions)
- Internal: follow your CI/CD function deployment steps (add here if available).
```// filepath: /Users/shahilfaizi/Documents/New project/api/transactions/README.md
# Transactions API Placeholder

This project uses Supabase Edge Functions for production transaction mutations.

Recommended functions:

- `wallet-command` for wallet create/credit/debit/freeze
  - Example (JSON body): `{ "action":"adjust", "userId":"user-123", "amount":100, "type":"credit", "reason":"admin" }`

- `payment-webhook` for signed payment provider callbacks
  - Example: POST webhook with provider signature header; verify and call payment processing functions.

- `admin-command` for high-risk admin actions
  - Example (JSON body): `{ "action":"create_user","user":{ "email":"x@x.com", "username":"x" } }`

Required environment variables (examples):

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` (server-only, never exposed to browser)
- `SUPABASE_ANON_KEY` (browser-safe for client usage)
- `SUPABASE_FUNCTIONS_URL` (if using a separate functions domain)

Security

- Do not expose service-role keys or privileged wallet mutation endpoints directly in the React browser app.
- Keep functions that perform money mutations behind server-side execution and strict auth.

Links

- [Supabase Edge Functions](https://supabase.com/docs/guides/functions)
- Internal: follow your CI/CD function deployment steps (add here if available).