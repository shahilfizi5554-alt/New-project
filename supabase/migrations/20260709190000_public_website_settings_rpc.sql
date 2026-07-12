create or replace function public.get_public_website_settings()
returns table (
  site_status text,
  hero_title text,
  hero_subtitle text,
  region text,
  banners jsonb,
  configuration jsonb
)
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select
    website_settings.site_status,
    website_settings.hero_title,
    website_settings.hero_subtitle,
    website_settings.region,
    coalesce(
      (
        select jsonb_agg(published_banner.value)
        from jsonb_array_elements(website_settings.banners) as published_banner(value)
        where published_banner.value->>'status' = 'Published'
      ),
      '[]'::jsonb
    ) as banners,
    jsonb_strip_nulls(
      jsonb_build_object(
        'colors', website_settings.configuration->'colors',
        'localization', website_settings.configuration->'localization',
        'web-message', website_settings.configuration->'web-message',
        'welcome-message', website_settings.configuration->'welcome-message',
        'invite-bonus', website_settings.configuration->'invite-bonus',
        'first-deposit', website_settings.configuration->'first-deposit'
      )
    ) as configuration
  from public.website_settings
  where website_settings.id = 'default';
$$;

revoke all on function public.get_public_website_settings() from public;
grant execute on function public.get_public_website_settings() to anon, authenticated;
