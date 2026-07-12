# Gaming Platform Architecture

## Stack

- Frontend: React, Vite, TypeScript
- Admin UI: Tailwind CSS, ApexCharts
- Backend: Supabase Auth, PostgreSQL, Edge Functions
- Real-time: Supabase Realtime for live bets, game results, payments, and notifications
- Storage: Supabase Storage for receipts, KYC/admin documents, and report exports
- Deployment: Vercel for frontend, Supabase for backend

## Applications

- User App
- Admin Panel
- Agent Panel
- Super Admin Panel
- API / Edge Functions
- Wallet System
- Payment System
- Notification System
- Reports and Analytics

## Phases

### Phase 1

- Admin login
- Dashboard
- User management
- Wallets
- Deposits
- Withdrawals
- Gift codes
- Agent panel

### Phase 2

- Wingo
- K3
- 5D
- Lottery
- Certified RTP / house-edge display
- Result scheduler for public rounds

Outcome generation must stay auditable and compliant. The admin panel can pause games, schedule rounds, set certified RTP metadata, and monitor variance. It must not provide hidden controls to manipulate individual player outcomes.

### Phase 3

- Referral
- VIP system
- Cashback
- Promotions
- Reports
- Analytics

### Phase 4

- Security center
- Audit logs
- Role permissions
- 2FA requirements
- IP restrictions
- API keys

## Backend Rules

- Browser clients use publishable Supabase keys only.
- Service-role keys live only in Supabase Edge Functions or another trusted backend.
- Payment webhooks require signatures.
- Admin commands require authenticated admin users and audit logs.
- Wallet mutations must be server-side and append-only through transaction records.
- RLS must stay enabled on every exposed table.
- Admin-wide data access should go through Edge Functions with role checks and audit reasons.

## Supabase Tables

- `profiles`
- `admin_memberships`
- `agents`
- `user_settings`
- `account_balances`
- `account_transactions`
- `deposits`
- `withdrawals`
- `games`
- `game_results`
- `bets`
- `commissions`
- `gift_codes`
- `notifications`
- `platform_settings`
- `audit_logs`
- `api_keys`

## Edge Functions

- `health-check`: safe deployment readiness probe for admin diagnostics
- `admin-user-command`: audited Supabase Auth user creation and role management
- `admin-command`: audited high-risk admin operations
- `game-command`: audited game catalog and public RTP/status configuration
- `wallet-command`: audited wallet create/credit/debit/freeze operations
- `payment-webhook`: signed deposit/withdrawal provider callbacks
- `schedule-results`: scheduled game rounds with fairness seed hashes
