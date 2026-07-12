create schema if not exists private;

revoke all on schema private from public;
grant usage on schema private to authenticated;

create table if not exists private.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

insert into private.admin_users (user_id)
select id
from auth.users
on conflict (user_id) do nothing;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, private
as $$
  select
    (select auth.uid()) is not null
    and exists (
      select 1
      from private.admin_users
      where user_id = (select auth.uid())
    );
$$;

revoke all on function private.is_admin() from public;
revoke all on function private.is_admin() from anon;
grant execute on function private.is_admin() to authenticated;

create table if not exists public.website_settings (
  id text primary key default 'default',
  site_status text not null default 'Live'
    check (site_status in ('Live', 'Maintenance')),
  hero_title text not null,
  hero_subtitle text not null,
  region text not null default 'India',
  banners jsonb not null default '[]'::jsonb
    check (jsonb_typeof(banners) = 'array'),
  configuration jsonb not null default '{}'::jsonb
    check (jsonb_typeof(configuration) = 'object'),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id),
  constraint website_settings_singleton check (id = 'default')
);

create table if not exists public.payment_groups (
  pay_id integer primary key check (pay_id > 0),
  name text not null check (length(name) between 1 and 80),
  system_name text not null unique check (length(system_name) between 1 and 80),
  scope text not null default '',
  max_bonus numeric(8, 2) not null default 0
    check (max_bonus between 0 and 100),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id)
);

create table if not exists public.payment_gateways (
  gateway_id integer primary key check (gateway_id > 0),
  pay_type_id integer not null check (pay_type_id > 0),
  name text not null check (length(name) between 1 and 120),
  system_name text not null unique check (length(system_name) between 1 and 80),
  min_price numeric(16, 2) not null default 0 check (min_price >= 0),
  max_price numeric(16, 2) not null check (max_price >= min_price),
  scope text not null default '',
  send_url text not null check (length(send_url) between 1 and 500),
  bonus numeric(8, 2) not null default 0 check (bonus between 0 and 100),
  mode text not null check (mode in ('deposit', 'withdrawal')),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id)
);

create index if not exists payment_gateways_mode_idx
  on public.payment_gateways (mode);

create index if not exists payment_gateways_pay_type_idx
  on public.payment_gateways (pay_type_id);

create table if not exists public.payment_gift_tiers (
  tier_id integer primary key check (tier_id > 0),
  deposit_amount numeric(16, 2) not null check (deposit_amount > 0),
  gift_amount numeric(16, 2) not null check (gift_amount >= 0),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id)
);

alter table public.website_settings enable row level security;
alter table public.payment_groups enable row level security;
alter table public.payment_gateways enable row level security;
alter table public.payment_gift_tiers enable row level security;

drop policy if exists website_settings_admin_all on public.website_settings;
create policy website_settings_admin_all
on public.website_settings
for all
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

drop policy if exists payment_groups_admin_all on public.payment_groups;
create policy payment_groups_admin_all
on public.payment_groups
for all
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

drop policy if exists payment_gateways_admin_all on public.payment_gateways;
create policy payment_gateways_admin_all
on public.payment_gateways
for all
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

drop policy if exists payment_gift_tiers_admin_all on public.payment_gift_tiers;
create policy payment_gift_tiers_admin_all
on public.payment_gift_tiers
for all
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

revoke all on public.website_settings from public, anon;
revoke all on public.payment_groups from public, anon;
revoke all on public.payment_gateways from public, anon;
revoke all on public.payment_gift_tiers from public, anon;

grant select, insert, update, delete on public.website_settings to authenticated;
grant select, insert, update, delete on public.payment_groups to authenticated;
grant select, insert, update, delete on public.payment_gateways to authenticated;
grant select, insert, update, delete on public.payment_gift_tiers to authenticated;

insert into public.website_settings (
  id,
  site_status,
  hero_title,
  hero_subtitle,
  region,
  banners,
  configuration
)
values (
  'default',
  'Live',
  'Play smarter with MyApp',
  'Games, rewards, and wallet flows managed from one secure dashboard.',
  'India',
  '[
    {"id": 1, "title": "Welcome bonus", "placement": "Homepage hero", "status": "Published"},
    {"id": 2, "title": "VIP cashback", "placement": "Dashboard rail", "status": "Published"},
    {"id": 3, "title": "Festival campaign", "placement": "Promotion page", "status": "Paused"}
  ]'::jsonb,
  '{}'::jsonb
)
on conflict (id) do nothing;

insert into public.payment_groups (pay_id, name, system_name, scope, max_bonus)
values
  (1, 'UPI', 'UPI', '100|200|500|1000|2000', 5),
  (11, 'USDT', 'USDT', '10|20|50|100|200', 3)
on conflict (pay_id) do nothing;

insert into public.payment_gateways (
  gateway_id,
  pay_type_id,
  name,
  system_name,
  min_price,
  max_price,
  scope,
  send_url,
  bonus,
  mode
)
values
  (1, 3001, 'UPI-INR', 'IND01', 100, 200000, '100|200|500|1000|2000', '/pay/inr-deposit', 0, 'deposit'),
  (2, 3001, 'GooglePay-UPI', 'IND02', 100, 200000, '100|500|1000|5000', '/pay/inr-deposit', 1, 'deposit'),
  (3, 3011, 'USDT-TRC20', 'USDT01', 10, 100000, '10|25|50|100', '/pay/usdt', 2, 'deposit'),
  (4, 4001, 'Bank transfer', 'BANK01', 500, 100000, '500|1000|5000|10000', '/withdraw/bank', 0, 'withdrawal')
on conflict (gateway_id) do nothing;

insert into public.payment_gift_tiers (tier_id, deposit_amount, gift_amount)
values
  (1, 500, 15),
  (2, 1000, 40),
  (3, 5000, 250)
on conflict (tier_id) do nothing;
