-- MC2G — autoriser l'administration à gérer le statut des cartes
-- À exécuter après membership_cards.sql et mc2g_roles.sql.
grant update (status, renewed_at, replaced_at) on public.membership_cards to authenticated;
drop policy if exists "admin gérer statuts cartes" on public.membership_cards;
create policy "admin gérer statuts cartes" on public.membership_cards
  for update to authenticated
  using (public.mc2g_has_role(array['admin']))
  with check (public.mc2g_has_role(array['admin']));
