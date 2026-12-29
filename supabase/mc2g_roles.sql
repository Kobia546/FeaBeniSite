-- MC2G — rôles et autorisations responsables
-- À exécuter après membership_cards.sql, church_events.sql et prayer_requests.sql.
-- Aucun membre ne peut s'attribuer un rôle depuis son profil.

alter table public.profiles
  add column if not exists role text not null default 'member'
  check (role in ('member','prayer_team','content_manager','admin'));

-- Empêche l'auto-promotion : les membres ne peuvent modifier que leurs champs personnels.
revoke update on public.profiles from authenticated;
grant update (full_name, phone, department, updated_at) on public.profiles to authenticated;
grant select on public.profiles to authenticated;

create or replace function public.mc2g_has_role(allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and p.role = any(allowed_roles)
  );
$$;

revoke all on function public.mc2g_has_role(text[]) from public, anon;
grant execute on function public.mc2g_has_role(text[]) to authenticated;

-- Événements : consultation publique des seuls événements publiés ; gestion par responsables habilités.
drop policy if exists "événements publiés visibles" on public.church_events;
create policy "événements publiés visibles" on public.church_events
  for select to anon, authenticated
  using (published = true or public.mc2g_has_role(array['admin','content_manager']));

grant insert, update, delete on public.church_events to authenticated;
drop policy if exists "responsables gérer événements" on public.church_events;
create policy "responsables gérer événements" on public.church_events
  for all to authenticated
  using (public.mc2g_has_role(array['admin','content_manager']))
  with check (public.mc2g_has_role(array['admin','content_manager']));

-- Demandes de prière : lecture et traitement uniquement par l'équipe autorisée ou l'admin.
drop policy if exists "prière: consulter sa demande" on public.prayer_requests;
create policy "prière: consulter sa demande" on public.prayer_requests
  for select to authenticated
  using (
    requester_id = (select auth.uid())
    or public.mc2g_has_role(array['admin','prayer_team'])
  );

grant update (status) on public.prayer_requests to authenticated;
drop policy if exists "équipe prière traiter demandes" on public.prayer_requests;
create policy "équipe prière traiter demandes" on public.prayer_requests
  for update to authenticated
  using (public.mc2g_has_role(array['admin','prayer_team']))
  with check (public.mc2g_has_role(array['admin','prayer_team']));

-- Accès de consultation aux profils et cartes pour l'administration.
drop policy if exists "admin consulter tous les profils" on public.profiles;
create policy "admin consulter tous les profils" on public.profiles
  for select to authenticated
  using (public.mc2g_has_role(array['admin']));

drop policy if exists "admin consulter toutes les cartes" on public.membership_cards;
create policy "admin consulter toutes les cartes" on public.membership_cards
  for select to authenticated
  using (public.mc2g_has_role(array['admin']));
