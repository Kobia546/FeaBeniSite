-- Autoriser les administrateurs à lire les cultes non publics et garantir les droits de pilotage.
drop policy if exists "MC2G Smart Culte public active services" on public.mc2g_smart_culte_services;
create policy "MC2G Smart Culte public active services"
  on public.mc2g_smart_culte_services for select to anon, authenticated
  using (
    status = 'live'
    or exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );

drop policy if exists "MC2G Smart Culte admin manage services" on public.mc2g_smart_culte_services;
create policy "MC2G Smart Culte admin manage services"
  on public.mc2g_smart_culte_services for all to authenticated
  using (exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  ))
  with check (exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  ));

notify pgrst, 'reload schema';
