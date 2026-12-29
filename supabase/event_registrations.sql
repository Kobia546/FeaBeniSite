-- MC2G — inscriptions des fidèles aux événements
create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.church_events(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint event_registrations_event_user_unique unique(event_id, user_id)
);

create index if not exists event_registrations_event_idx
  on public.event_registrations(event_id, created_at);

alter table public.event_registrations enable row level security;
revoke all on public.event_registrations from anon, authenticated;
grant select, insert, delete on public.event_registrations to authenticated;

drop policy if exists "fidèle consulter ses inscriptions" on public.event_registrations;
create policy "fidèle consulter ses inscriptions" on public.event_registrations
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or public.mc2g_has_role(array['admin','content_manager'])
  );

drop policy if exists "fidèle s'inscrire à un événement publié" on public.event_registrations;
create policy "fidèle s'inscrire à un événement publié" on public.event_registrations
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.church_events e
      where e.id = event_id and e.published = true and e.starts_at > now()
    )
  );

drop policy if exists "fidèle annuler sa propre inscription" on public.event_registrations;
create policy "fidèle annuler sa propre inscription" on public.event_registrations
  for delete to authenticated
  using (user_id = (select auth.uid()));
