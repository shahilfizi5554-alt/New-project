do $$
declare
  demo_user_id uuid := '11111111-1111-4111-8111-111111111111';
begin
  if exists (select 1 from auth.users where id = demo_user_id) then
    insert into public.profiles (id, username, full_name, bio, avatar_url)
    values (
      demo_user_id,
      'john_doe',
      'John Doe',
      'A passionate developer.',
      'https://example.com/avatar.jpg'
    )
    on conflict (id) do update set
      username = excluded.username,
      full_name = excluded.full_name,
      bio = excluded.bio,
      avatar_url = excluded.avatar_url;

    insert into public.user_settings (user_id, theme, language, email_notifications)
    values (demo_user_id, 'light', 'en', true)
    on conflict (user_id) do update set
      theme = excluded.theme,
      language = excluded.language,
      email_notifications = excluded.email_notifications;

    insert into public.account_balances (user_id, wallet_name, available_balance, pending_balance, currency)
    values (demo_user_id, 'Primary wallet', 18420.50, 1250.00, 'USD')
    on conflict (user_id, wallet_name) do update set
      available_balance = excluded.available_balance,
      pending_balance = excluded.pending_balance,
      currency = excluded.currency;

    insert into public.deposits (user_id, amount, currency, provider, provider_reference, status)
    values (demo_user_id, 1250.00, 'USD', 'demo-provider', 'DEP-DEMO-001', 'approved')
    on conflict do nothing;

    insert into public.withdrawals (user_id, amount, currency, payout_method, payout_reference, status, risk_score)
    values (demo_user_id, 420.00, 'USD', 'bank', 'WDR-DEMO-001', 'pending', 24)
    on conflict do nothing;
  end if;
end $$;

insert into public.games (slug, name, game_type, certified_rtp, round_interval_seconds, status, rules)
values
  ('wingo', 'Wingo', 'wingo', 96.00, 180, 'live', '{"certified": true}'::jsonb),
  ('k3', 'K3', 'k3', 95.80, 60, 'live', '{"certified": true}'::jsonb),
  ('5d', '5D', '5d', 96.20, 300, 'review', '{"certified": true}'::jsonb),
  ('lottery', 'Lottery', 'lottery', 94.50, 86400, 'live', '{"certified": true}'::jsonb)
on conflict (slug) do update set
  name = excluded.name,
  game_type = excluded.game_type,
  certified_rtp = excluded.certified_rtp,
  round_interval_seconds = excluded.round_interval_seconds,
  status = excluded.status,
  rules = excluded.rules;

insert into public.gift_codes (code, amount, currency, max_redemptions, status)
values
  ('WELCOME100', 100.00, 'USD', 1000, 'active'),
  ('VIPBOOST', 250.00, 'USD', 200, 'active'),
  ('CASHBACK25', 25.00, 'USD', 5000, 'paused'),
  ('WIN10', 10.00, 'USD', 1000, 'active'),
  ('DOUBLEUP', 20.00, 'USD', 500, 'active')
on conflict (code) do update set
  amount = excluded.amount,
  max_redemptions = excluded.max_redemptions,
  status = excluded.status;

insert into public.platform_settings (key, value)
values
  ('wallet_limits', '{"max_stake": 250, "daily_loss_limit": 1000, "payout_hold_threshold": 5000}'::jsonb),
  ('security', '{"mfa_required": true, "ip_restriction": true, "audit_logging": true}'::jsonb)
on conflict (key) do update set
  value = excluded.value,
  updated_at = now();
