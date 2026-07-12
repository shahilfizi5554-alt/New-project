drop policy if exists payment_gateways_admin_select on public.payment_gateways;
drop policy if exists payment_gateways_authenticated_select on public.payment_gateways;

create policy payment_gateways_authenticated_select
on public.payment_gateways
for select
to authenticated
using (mode in ('deposit', 'withdrawal') or (select private.is_admin()));
