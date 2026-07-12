revoke all on public.deposits from anon;
revoke all on public.withdrawals from anon;

grant select, insert on public.deposits to authenticated;
grant select, insert on public.withdrawals to authenticated;

drop policy if exists "Users can create their own deposit requests" on public.deposits;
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

drop policy if exists "Users can create their own withdrawal requests" on public.withdrawals;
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

drop policy if exists payment_gateways_admin_all on public.payment_gateways;
drop policy if exists payment_gateways_admin_select on public.payment_gateways;
drop policy if exists payment_gateways_admin_insert on public.payment_gateways;
drop policy if exists payment_gateways_admin_update on public.payment_gateways;
drop policy if exists payment_gateways_admin_delete on public.payment_gateways;

create policy payment_gateways_admin_select
on public.payment_gateways
for select
to authenticated
using (mode = 'deposit' or (select private.is_admin()));

create policy payment_gateways_admin_insert
on public.payment_gateways
for insert
to authenticated
with check ((select private.is_admin()));

create policy payment_gateways_admin_update
on public.payment_gateways
for update
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

create policy payment_gateways_admin_delete
on public.payment_gateways
for delete
to authenticated
using ((select private.is_admin()));
