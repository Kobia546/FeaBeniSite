-- MC2G — consultation sécurisée des participants par les responsables d'événements
create or replace function public.mc2g_event_registrations(event_uuid uuid)
returns table(registration_id uuid, full_name text, registered_at timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  select r.id, coalesce(nullif(trim(p.full_name), ''), 'Membre MC2G') as full_name, r.created_at
  from public.event_registrations r
  join public.profiles p on p.id = r.user_id
  where r.event_id = event_uuid
    and public.mc2g_has_role(array['admin','content_manager'])
  order by r.created_at asc;
$$;
revoke all on function public.mc2g_event_registrations(uuid) from public, anon;
grant execute on function public.mc2g_event_registrations(uuid) to authenticated;
