create index if not exists website_settings_updated_by_idx
  on public.website_settings (updated_by);

create index if not exists payment_groups_updated_by_idx
  on public.payment_groups (updated_by);

create index if not exists payment_gateways_updated_by_idx
  on public.payment_gateways (updated_by);

create index if not exists payment_gift_tiers_updated_by_idx
  on public.payment_gift_tiers (updated_by);
