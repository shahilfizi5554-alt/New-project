# Pasted Scaffold Mapping

The pasted scaffold requested backend integration files, SQL files, and deployment files. This project keeps those pieces, but uses safer Vite and Supabase patterns.

## File Mapping

- `lib/supabase.ts` -> `src/lib/supabase.ts`
- `hooks/useAuth.ts` -> `src/hooks/useAuth.ts`
- `services/api.ts` -> `src/services/api.ts`
- `services/auth.ts` -> `src/services/auth.ts`
- `services/wallet.ts` -> `src/services/wallet.ts`
- `services/games.ts` -> `src/services/games.ts`
- `services/rls.ts` -> `src/services/rls.ts`
- `schema.sql` -> `schema.sql`
- `seed.sql` -> `seed.sql`
- `query_functions.sql` -> `query_functions.sql`
- `Dockerfile` -> `Dockerfile`
- `docker-compose.yml` -> `docker-compose.yml`
- `README.md` -> `README.md`
- `components/Table.tsx` -> `src/components/Table.tsx`
- `pages/WalletSystem.tsx` -> `src/pages/WalletSystem.tsx`
- `pages/AdminTools.tsx` -> `src/pages/AdminTools.tsx`

## Security Differences

- Uses `import.meta.env`, not `process.env`, for Vite browser variables.
- Supports `VITE_SUPABASE_PUBLISHABLE_KEY` and legacy `VITE_SUPABASE_ANON_KEY`.
- Allows hosted Supabase, custom HTTPS Supabase domains, and local Supabase URLs.
- Uses Supabase Auth instead of a custom `users.password_hash` table.
- Keeps service-role secrets out of the browser.
- Enables RLS on exposed tables and uses explicit grants for Data API access.
- Uses Nginx to serve the static Vite build in Docker instead of running `node dist/main.js`.
- Adds `wallets` and `wallet_transactions` as RLS-backed compatibility views over the safer account tables.

## Notes

The original pasted SQL inserted password hashes and duplicate UUID references. That has been replaced with Auth-backed user references and safe seed data that only inserts user-owned records when the matching Supabase Auth user exists.
