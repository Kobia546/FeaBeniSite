-- Synchronisation de la régie SMART CULTE avec l'écran de projection et OBS.
alter table public.mc2g_smart_culte_services
  add column if not exists active_sequence_id uuid
  references public.mc2g_smart_culte_sequences(id) on delete set null;

-- Activer les événements Realtime sur la table de pilotage sans recréer la publication.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'mc2g_smart_culte_services'
  ) then
    alter publication supabase_realtime
      add table public.mc2g_smart_culte_services;
  end if;
end
$$;

notify pgrst, 'reload schema';
