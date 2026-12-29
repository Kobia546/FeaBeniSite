-- Invitations personnalisées aux événements MC2G
create extension if not exists pgcrypto;

create table if not exists public.event_invitations (
 id uuid primary key default gen_random_uuid(),
 event_id uuid not null references public.church_events(id) on delete cascade,
 census_id uuid not null references public.general_census(id) on delete cascade,
 token uuid not null default gen_random_uuid() unique,
 invited_name text not null,
 phone text not null,
 status text not null default 'pending' check (status in ('pending','confirmed','declined')),
 created_at timestamptz not null default now(),
 responded_at timestamptz,
 unique(event_id,census_id)
);
create index if not exists event_invitations_event_idx on public.event_invitations(event_id,created_at desc);
create index if not exists event_invitations_census_idx on public.event_invitations(census_id);
alter table public.event_invitations enable row level security;
revoke all on public.event_invitations from anon, authenticated;
grant select,insert,update,delete on public.event_invitations to authenticated;
drop policy if exists "Admins manage event invitations" on public.event_invitations;
create policy "Admins manage event invitations" on public.event_invitations
for all to authenticated using (
 exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='admin')
) with check (
 exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='admin')
);

create or replace function public.mc2g_get_event_invitation(invitation_token uuid)
returns jsonb
language sql
security definer
set search_path = public
as $$
 select jsonb_build_object(
  'token',i.token,'invited_name',i.invited_name,'status',i.status,
  'event',jsonb_build_object(
   'title',e.title,'category',e.category,'description',e.description,
   'starts_at',e.starts_at,'ends_at',e.ends_at,'location',e.location,
   'image_url',e.image_url
  )
 )
 from public.event_invitations i
 join public.church_events e on e.id=i.event_id
 where i.token=invitation_token and e.published=true
 limit 1;
$$;
revoke all on function public.mc2g_get_event_invitation(uuid) from public;
grant execute on function public.mc2g_get_event_invitation(uuid) to anon,authenticated;

create or replace function public.mc2g_respond_event_invitation(invitation_token uuid,response_status text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
 if response_status not in ('confirmed','declined') then return false; end if;
 update public.event_invitations i
 set status=response_status,responded_at=now()
 from public.church_events e
 where i.token=invitation_token and i.event_id=e.id and e.published=true;
 return found;
end;
$$;
revoke all on function public.mc2g_respond_event_invitation(uuid,text) from public;
grant execute on function public.mc2g_respond_event_invitation(uuid,text) to anon,authenticated;
