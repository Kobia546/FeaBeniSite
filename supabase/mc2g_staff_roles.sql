-- MC2G — attribution sécurisée des rôles du personnel et accès du responsable contenu
-- Prérequis : exécuter membership_cards.sql, mc2g_roles.sql puis homepage_visuals.sql.
-- Exécuter ensuite ce fichier complet.

create or replace function public.mc2g_assign_role(target_user_id uuid, new_role text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  current_admin_id uuid := auth.uid();
  admin_count integer;
begin
  if current_admin_id is null
     or not public.mc2g_has_role(array['admin']) then
    raise exception 'Accès refusé : administrateur général requis.';
  end if;

  if new_role not in ('member', 'prayer_team', 'content_manager', 'admin') then
    raise exception 'Rôle invalide.';
  end if;

  if target_user_id is null then
    raise exception 'Membre introuvable.';
  end if;

  if target_user_id = current_admin_id then
    raise exception 'Vous ne pouvez pas modifier votre propre rôle.';
  end if;

  if not exists (select 1 from public.profiles where id = target_user_id) then
    raise exception 'Ce compte ne possède pas encore de profil MC2G.';
  end if;

  if new_role <> 'admin' then
    select count(*) into admin_count from public.profiles where role = 'admin';
    if admin_count <= 1 and exists (
      select 1 from public.profiles where id = target_user_id and role = 'admin'
    ) then
      raise exception 'Impossible de retirer le dernier administrateur général.';
    end if;
  end if;

  update public.profiles
  set role = new_role, updated_at = now()
  where id = target_user_id;
end;
$$;

revoke all on function public.mc2g_assign_role(uuid, text) from public, anon;
grant execute on function public.mc2g_assign_role(uuid, text) to authenticated;

-- Le responsable du contenu peut gérer les visuels de la page d'accueil.
drop policy if exists "admin gérer visuels" on public.homepage_visuals;
drop policy if exists "responsables contenu gérer visuels" on public.homepage_visuals;
create policy "responsables contenu gérer visuels" on public.homepage_visuals
  for all to authenticated
  using (public.mc2g_has_role(array['admin','content_manager']))
  with check (public.mc2g_has_role(array['admin','content_manager']));

drop policy if exists "admin téléverser visuels" on storage.objects;
drop policy if exists "responsables contenu téléverser visuels" on storage.objects;
create policy "responsables contenu téléverser visuels" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'homepage-visuals'
    and public.mc2g_has_role(array['admin','content_manager'])
  );

drop policy if exists "admin modifier visuels stockés" on storage.objects;
drop policy if exists "responsables contenu modifier visuels stockés" on storage.objects;
create policy "responsables contenu modifier visuels stockés" on storage.objects
  for update to authenticated
  using (bucket_id = 'homepage-visuals' and public.mc2g_has_role(array['admin','content_manager']))
  with check (bucket_id = 'homepage-visuals' and public.mc2g_has_role(array['admin','content_manager']));

drop policy if exists "admin supprimer visuels stockés" on storage.objects;
drop policy if exists "responsables contenu supprimer visuels stockés" on storage.objects;
create policy "responsables contenu supprimer visuels stockés" on storage.objects
  for delete to authenticated
  using (bucket_id = 'homepage-visuals' and public.mc2g_has_role(array['admin','content_manager']));
