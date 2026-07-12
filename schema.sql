create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  full_name text,
  bio text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_memberships (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'super_admin', 'finance', 'support', 'operator')),
  permissions text[] not null default array[]::text[],
  ip_allowlist inet[] not null default array[]::inet[],
  mfa_required boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.agents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  parent_agent_id uuid references public.agents(id) on delete set null,
  agent_code text not null unique,
  commission_rate numeric(5, 2) not null default 0 check (commission_rate >= 0 and commission_rate <= 100),
  status text not null default 'active' check (status in ('active', 'review', 'suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  theme text not null default 'light' check (theme in ('light', 'dark')),
  language text not null default 'en',
  email_notifications boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.account_balances (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  wallet_name text not null default 'Primary wallet',
  available_balance numeric(12, 2) not null default 0 check (available_balance >= 0),
  pending_balance numeric(12, 2) not null default 0 check (pending_balance >= 0),
  currency text not null default 'USD',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, wallet_name)
);

create table if not exists public.account_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  balance_id uuid references public.account_balances(id) on delete set null,
  transaction_type text not null check (transaction_type in ('credit', 'debit', 'adjustment')),
  amount numeric(12, 2) not null check (amount > 0),
  status text not null default 'pending' check (status in ('pending', 'settled', 'review')),
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.deposits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount numeric(12, 2) not null check (amount > 0),
  currency text not null default 'USD',
  provider text not null,
  provider_reference text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'expired')),
  reviewed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create table if not exists public.withdrawals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount numeric(12, 2) not null check (amount > 0),
  currency text not null default 'USD',
  payout_method text not null,
  payout_reference text,
  risk_score integer not null default 0 check (risk_score >= 0 and risk_score <= 100),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'paid', 'held')),
  reviewed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  game_type text not null check (game_type in ('wingo', 'k3', '5d', 'lottery', 'other')),
  certified_rtp numeric(5, 2) not null check (certified_rtp > 0 and certified_rtp < 100),
  house_edge numeric(5, 2) generated always as (100 - certified_rtp) stored,
  round_interval_seconds integer not null default 180 check (round_interval_seconds > 0),
  status text not null default 'live' check (status in ('draft', 'live', 'paused', 'review')),
  rules jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.game_results (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games(id) on delete cascade,
  round_code text not null,
  scheduled_at timestamptz not null,
  closed_at timestamptz,
  result_payload jsonb,
  result_hash text,
  fairness_seed_hash text,
  status text not null default 'scheduled' check (status in ('scheduled', 'closed', 'published', 'voided')),
  created_at timestamptz not null default now(),
  unique (game_id, round_code)
);

create table if not exists public.bets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  game_id uuid not null references public.games(id) on delete restrict,
  result_id uuid references public.game_results(id) on delete set null,
  stake numeric(12, 2) not null check (stake > 0),
  potential_payout numeric(12, 2) not null default 0 check (potential_payout >= 0),
  bet_payload jsonb not null default '{}'::jsonb,
  status text not null default 'open' check (status in ('open', 'won', 'lost', 'voided', 'settled')),
  created_at timestamptz not null default now(),
  settled_at timestamptz
);

create table if not exists public.commissions (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid not null references public.agents(id) on delete cascade,
  source_user_id uuid references auth.users(id) on delete set null,
  amount numeric(12, 2) not null check (amount >= 0),
  currency text not null default 'USD',
  status text not null default 'pending' check (status in ('pending', 'approved', 'paid')),
  created_at timestamptz not null default now()
);

create table if not exists public.gift_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  amount numeric(12, 2) not null check (amount > 0),
  currency text not null default 'USD',
  max_redemptions integer not null check (max_redemptions > 0),
  redeemed_count integer not null default 0 check (redeemed_count >= 0),
  expires_at timestamptz,
  status text not null default 'active' check (status in ('active', 'paused', 'expired')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  channel text not null default 'in_app' check (channel in ('in_app', 'email', 'sms', 'push')),
  title text not null,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.platform_settings (
  key text primary key,
  value jsonb not null,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  ip_address inet,
  user_agent text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.api_keys (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  key_hash text not null,
  scopes text[] not null default array[]::text[],
  status text not null default 'active' check (status in ('active', 'revoked')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  last_used_at timestamptz
);

create or replace view public.wallets
with (security_invoker = true)
as
select
  user_id,
  available_balance as balance,
  pending_balance,
  currency,
  true as is_active,
  updated_at
from public.account_balances
where wallet_name = 'Primary wallet';

create or replace view public.wallet_transactions
with (security_invoker = true)
as
select
  id,
  user_id as wallet_id,
  amount,
  case
    when transaction_type = 'credit' then 'deposit'
    when transaction_type = 'debit' then 'withdrawal'
    else 'bonus'
  end as type,
  status,
  null::text as tx_hash,
  created_at
from public.account_transactions;

grant select, insert, update on public.profiles to authenticated;
grant select on public.admin_memberships to authenticated;
grant select on public.agents to authenticated;
grant select, insert, update on public.user_settings to authenticated;
grant select on public.account_balances to authenticated;
grant select on public.account_transactions to authenticated;
grant select, insert on public.deposits to authenticated;
grant select, insert on public.withdrawals to authenticated;
grant select on public.games to authenticated;
grant select on public.game_results to authenticated;
grant select on public.bets to authenticated;
grant select on public.commissions to authenticated;
grant select on public.gift_codes to authenticated;
grant select, update on public.notifications to authenticated;
grant select on public.platform_settings to authenticated;
grant select on public.audit_logs to authenticated;
grant select on public.wallets to authenticated;
grant select on public.wallet_transactions to authenticated;

alter table public.profiles enable row level security;
alter table public.admin_memberships enable row level security;
alter table public.agents enable row level security;
alter table public.user_settings enable row level security;
alter table public.account_balances enable row level security;
alter table public.account_transactions enable row level security;
alter table public.deposits enable row level security;
alter table public.withdrawals enable row level security;
alter table public.games enable row level security;
alter table public.game_results enable row level security;
alter table public.bets enable row level security;
alter table public.commissions enable row level security;
alter table public.gift_codes enable row level security;
alter table public.notifications enable row level security;
alter table public.platform_settings enable row level security;
alter table public.audit_logs enable row level security;
alter table public.api_keys enable row level security;

create index if not exists agents_user_id_idx on public.agents (user_id);
create index if not exists account_balances_user_id_idx on public.account_balances (user_id);
create index if not exists account_transactions_user_id_created_at_idx on public.account_transactions (user_id, created_at desc);
create index if not exists deposits_user_id_created_at_idx on public.deposits (user_id, created_at desc);
create index if not exists withdrawals_user_id_created_at_idx on public.withdrawals (user_id, created_at desc);
create index if not exists bets_user_id_created_at_idx on public.bets (user_id, created_at desc);
create index if not exists game_results_game_schedule_idx on public.game_results (game_id, scheduled_at desc);
create index if not exists commissions_agent_id_idx on public.commissions (agent_id);
create index if not exists notifications_user_id_created_at_idx on public.notifications (user_id, created_at desc);
create index if not exists audit_logs_created_at_idx on public.audit_logs (created_at desc);

create or replace function public.current_app_role()
returns text
language sql
stable
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', 'user');
$$;

revoke execute on function public.current_app_role() from public;
revoke execute on function public.current_app_role() from anon;
grant execute on function public.current_app_role() to authenticated;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke execute on function public.set_updated_at() from public;
revoke execute on function public.set_updated_at() from anon, authenticated;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists set_user_settings_updated_at on public.user_settings;
create trigger set_user_settings_updated_at
before update on public.user_settings
for each row execute function public.set_updated_at();

drop trigger if exists set_account_balances_updated_at on public.account_balances;
create trigger set_account_balances_updated_at
before update on public.account_balances
for each row execute function public.set_updated_at();

drop trigger if exists set_agents_updated_at on public.agents;
create trigger set_agents_updated_at
before update on public.agents
for each row execute function public.set_updated_at();

drop trigger if exists set_games_updated_at on public.games;
create trigger set_games_updated_at
before update on public.games
for each row execute function public.set_updated_at();

drop policy if exists "Users can read their own profile" on public.profiles;
drop policy if exists "Admins can read profiles" on public.profiles;
drop policy if exists "Users can insert their own profile" on public.profiles;
drop policy if exists "Users can update their own profile" on public.profiles;
drop policy if exists "Users can read their own settings" on public.user_settings;
drop policy if exists "Users can insert their own settings" on public.user_settings;
drop policy if exists "Users can update their own settings" on public.user_settings;
drop policy if exists "Users can read their own balances" on public.account_balances;
drop policy if exists "Finance admins can read balances" on public.account_balances;
drop policy if exists "Users can read their own transactions" on public.account_transactions;
drop policy if exists "Finance admins can read transactions" on public.account_transactions;
drop policy if exists "Admins can read admin memberships" on public.admin_memberships;
drop policy if exists "Agents can read own agent record" on public.agents;
drop policy if exists "Users can read their own deposits" on public.deposits;
drop policy if exists "Users can create their own deposit requests" on public.deposits;
drop policy if exists "Users can read their own withdrawals" on public.withdrawals;
drop policy if exists "Users can create their own withdrawal requests" on public.withdrawals;
drop policy if exists "Authenticated users can read games" on public.games;
drop policy if exists "Authenticated users can read game results" on public.game_results;
drop policy if exists "Users can read their own bets" on public.bets;
drop policy if exists "Agents can read own commissions" on public.commissions;
drop policy if exists "Authenticated users can read active gift codes" on public.gift_codes;
drop policy if exists "Users can read their own notifications" on public.notifications;
drop policy if exists "Users can update their own notification read state" on public.notifications;
drop policy if exists "Admins can read platform settings" on public.platform_settings;
drop policy if exists "Admins can read audit logs" on public.audit_logs;

create policy "Users can read their own profile"
on public.profiles
for select
to authenticated
using ((select auth.uid()) = id);

create policy "Admins can read profiles"
on public.profiles
for select
to authenticated
using (public.current_app_role() in ('support', 'admin', 'super_admin'));

create policy "Users can insert their own profile"
on public.profiles
for insert
to authenticated
with check ((select auth.uid()) = id);

create policy "Users can update their own profile"
on public.profiles
for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy "Users can read their own settings"
on public.user_settings
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can insert their own settings"
on public.user_settings
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users can update their own settings"
on public.user_settings
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can read their own balances"
on public.account_balances
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Finance admins can read balances"
on public.account_balances
for select
to authenticated
using (public.current_app_role() in ('finance', 'admin', 'super_admin'));

create policy "Users can read their own transactions"
on public.account_transactions
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Finance admins can read transactions"
on public.account_transactions
for select
to authenticated
using (public.current_app_role() in ('finance', 'admin', 'super_admin'));

create policy "Admins can read admin memberships"
on public.admin_memberships
for select
to authenticated
using (public.current_app_role() in ('admin', 'super_admin'));

create policy "Agents can read own agent record"
on public.agents
for select
to authenticated
using ((select auth.uid()) = user_id or public.current_app_role() in ('admin', 'super_admin'));

create policy "Users can read their own deposits"
on public.deposits
for select
to authenticated
using ((select auth.uid()) = user_id or public.current_app_role() in ('finance', 'admin', 'super_admin'));

create policy "Users can create their own deposit requests"
on public.deposits
for insert
to authenticated
with check (
  (select auth.uid()) = user_id
  and status = 'pending'
  and reviewed_by is null
  and reviewed_at is null
);

create policy "Users can read their own withdrawals"
on public.withdrawals
for select
to authenticated
using ((select auth.uid()) = user_id or public.current_app_role() in ('finance', 'admin', 'super_admin'));

create policy "Users can create their own withdrawal requests"
on public.withdrawals
for insert
to authenticated
with check (
  (select auth.uid()) = user_id
  and status = 'pending'
  and reviewed_by is null
  and reviewed_at is null
);

create policy "Authenticated users can read games"
on public.games
for select
to authenticated
using (true);

create policy "Authenticated users can read game results"
on public.game_results
for select
to authenticated
using (true);

create policy "Users can read their own bets"
on public.bets
for select
to authenticated
using ((select auth.uid()) = user_id or public.current_app_role() in ('operator', 'admin', 'super_admin'));

create policy "Agents can read own commissions"
on public.commissions
for select
to authenticated
using (
  exists (
    select 1
    from public.agents
    where agents.id = commissions.agent_id
      and agents.user_id = (select auth.uid())
  )
  or public.current_app_role() in ('finance', 'admin', 'super_admin')
);

create policy "Authenticated users can read active gift codes"
on public.gift_codes
for select
to authenticated
using (status = 'active' or public.current_app_role() in ('operator', 'admin', 'super_admin'));

create policy "Users can read their own notifications"
on public.notifications
for select
to authenticated
using (user_id = (select auth.uid()) or user_id is null or public.current_app_role() in ('support', 'admin', 'super_admin'));

create policy "Users can update their own notification read state"
on public.notifications
for update
to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy "Admins can read platform settings"
on public.platform_settings
for select
to authenticated
using (public.current_app_role() in ('admin', 'super_admin'));

create policy "Admins can read audit logs"
on public.audit_logs
for select
to authenticated
using (public.current_app_role() in ('admin', 'super_admin'));

do $$
begin
  alter publication supabase_realtime add table public.notifications;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.bets;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.game_results;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.deposits;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.withdrawals;
exception when duplicate_object then null;
end $$;
