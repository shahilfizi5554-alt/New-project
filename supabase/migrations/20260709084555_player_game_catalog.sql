create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique
    check (slug ~ '^[a-z0-9-]+$'),
  name text not null
    check (length(name) between 1 and 100),
  game_type text not null
    check (game_type in ('wingo', 'k3', '5d', 'lottery', 'other')),
  certified_rtp numeric(5, 2) not null
    check (certified_rtp > 0 and certified_rtp < 100),
  house_edge numeric(5, 2)
    generated always as (100 - certified_rtp) stored,
  round_interval_seconds integer not null
    check (round_interval_seconds > 0),
  status text not null default 'draft'
    check (status in ('draft', 'live', 'paused', 'review')),
  rules jsonb not null default '{}'::jsonb
    check (jsonb_typeof(rules) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists games_status_name_idx
  on public.games (status, name);

create table if not exists public.game_results (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games (id) on delete cascade,
  round_code text not null,
  scheduled_at timestamptz not null,
  status text not null default 'scheduled'
    check (status in ('scheduled', 'closed', 'published', 'voided')),
  result_hash text,
  fairness_seed_hash text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  unique (game_id, round_code)
);

create index if not exists game_results_game_schedule_idx
  on public.game_results (game_id, scheduled_at desc);

alter table public.games enable row level security;
alter table public.game_results enable row level security;

drop policy if exists games_public_read_live on public.games;
create policy games_public_read_live
on public.games
for select
to anon, authenticated
using (status = 'live');

drop policy if exists games_admin_all on public.games;
create policy games_admin_all
on public.games
for all
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

drop policy if exists game_results_public_read_published on public.game_results;
create policy game_results_public_read_published
on public.game_results
for select
to anon, authenticated
using (status = 'published');

drop policy if exists game_results_admin_all on public.game_results;
create policy game_results_admin_all
on public.game_results
for all
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

revoke all on public.games from public;
revoke all on public.game_results from public;

grant select on public.games to anon;
grant select, insert, update, delete on public.games to authenticated;
grant select on public.game_results to anon;
grant select, insert, update, delete on public.game_results to authenticated;

insert into public.games (
  slug,
  name,
  game_type,
  certified_rtp,
  round_interval_seconds,
  status,
  rules
)
values
  (
    'color-rush',
    'Color Rush',
    'wingo',
    96.00,
    180,
    'live',
    '{"category":"Quick play","description":"Follow the public color and number draw in a fast three-minute round.","players":"2.4K","accent":"coral"}'::jsonb
  ),
  (
    'dice-arena',
    'Dice Arena',
    'k3',
    95.80,
    60,
    'live',
    '{"category":"Dice","description":"Three precision dice, transparent rules, and one-minute rounds.","players":"1.8K","accent":"moss"}'::jsonb
  ),
  (
    'number-matrix',
    'Number Matrix',
    '5d',
    96.20,
    300,
    'live',
    '{"category":"Numbers","description":"Build a five-digit selection and follow the scheduled public draw.","players":"940","accent":"ink"}'::jsonb
  ),
  (
    'lucky-wheel',
    'Lucky Wheel',
    'lottery',
    94.50,
    86400,
    'live',
    '{"category":"Daily draw","description":"A daily wheel event with published schedule and fairness records.","players":"3.1K","accent":"gold"}'::jsonb
  )
on conflict (slug) do update
set
  name = excluded.name,
  game_type = excluded.game_type,
  certified_rtp = excluded.certified_rtp,
  round_interval_seconds = excluded.round_interval_seconds,
  status = excluded.status,
  rules = excluded.rules,
  updated_at = now();
