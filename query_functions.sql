create or replace view public.admin_wallet_overview
with (security_invoker = true)
as
select
  count(*) as wallet_count,
  coalesce(sum(available_balance), 0) as total_available_balance,
  coalesce(sum(pending_balance), 0) as total_pending_balance,
  currency
from public.account_balances
group by currency;

create or replace view public.admin_payment_overview
with (security_invoker = true)
as
select
  'deposits' as payment_type,
  status,
  count(*) as request_count,
  coalesce(sum(amount), 0) as total_amount
from public.deposits
group by status
union all
select
  'withdrawals' as payment_type,
  status,
  count(*) as request_count,
  coalesce(sum(amount), 0) as total_amount
from public.withdrawals
group by status;

create or replace view public.admin_game_overview
with (security_invoker = true)
as
select
  games.id,
  games.name,
  games.game_type,
  games.certified_rtp,
  games.house_edge,
  games.status,
  count(game_results.id) as scheduled_rounds
from public.games
left join public.game_results on game_results.game_id = games.id
group by games.id;

grant select on public.admin_wallet_overview to authenticated;
grant select on public.admin_payment_overview to authenticated;
grant select on public.admin_game_overview to authenticated;
