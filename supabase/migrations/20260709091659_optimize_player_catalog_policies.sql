drop policy if exists games_public_read_live on public.games;
drop policy if exists games_admin_all on public.games;

create policy games_anon_read_live
on public.games
for select
to anon
using (status = 'live');

create policy games_authenticated_read
on public.games
for select
to authenticated
using (status = 'live' or (select private.is_admin()));

create policy games_admin_insert
on public.games
for insert
to authenticated
with check ((select private.is_admin()));

create policy games_admin_update
on public.games
for update
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

create policy games_admin_delete
on public.games
for delete
to authenticated
using ((select private.is_admin()));

drop policy if exists game_results_public_read_published on public.game_results;
drop policy if exists game_results_admin_all on public.game_results;

create policy game_results_anon_read_published
on public.game_results
for select
to anon
using (status = 'published');

create policy game_results_authenticated_read
on public.game_results
for select
to authenticated
using (status = 'published' or (select private.is_admin()));

create policy game_results_admin_insert
on public.game_results
for insert
to authenticated
with check ((select private.is_admin()));

create policy game_results_admin_update
on public.game_results
for update
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

create policy game_results_admin_delete
on public.game_results
for delete
to authenticated
using ((select private.is_admin()));
