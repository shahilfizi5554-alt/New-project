create table if not exists public.admin_memberships (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('admin', 'super_admin', 'finance', 'support', 'operator')),
  permissions text[] not null default array[]::text[],
  ip_allowlist inet[] not null default array[]::inet[],
  mfa_required boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.admin_memberships enable row level security;

drop policy if exists "Admins can read admin memberships" on public.admin_memberships;
create policy "Admins can read admin memberships"
on public.admin_memberships
for select
to authenticated
using (
  coalesce((select auth.jwt() -> 'app_metadata' ->> 'role'), 'user')
    in ('admin', 'super_admin')
);

revoke all on public.admin_memberships from public, anon;
grant select on public.admin_memberships to authenticated;

delete from private.admin_users admin_user
where not exists (
  select 1
  from public.admin_memberships membership
  where membership.user_id = admin_user.user_id
)
and coalesce(
  (
    select raw_app_meta_data ->> 'role'
    from auth.users
    where id = admin_user.user_id
  ),
  'user'
) not in ('admin', 'super_admin', 'finance', 'support', 'operator');

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, private
as $$
  select
    (select auth.uid()) is not null
    and (
      coalesce((select auth.jwt() -> 'app_metadata' ->> 'role'), 'user')
        in ('admin', 'super_admin', 'finance', 'support', 'operator')
      or exists (
        select 1
        from public.admin_memberships
        where user_id = (select auth.uid())
          and role in ('admin', 'super_admin', 'finance', 'support', 'operator')
      )
    );
$$;

revoke all on function private.is_admin() from public;
revoke all on function private.is_admin() from anon;
grant execute on function private.is_admin() to authenticated;
