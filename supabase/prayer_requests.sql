-- MC2G — demandes de prière
-- Table publique pour déposer une demande ; lecture limitée au propriétaire connecté et aux responsables à venir.
create table if not exists public.prayer_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid references auth.users(id) on delete set null,
  requester_name text not null,
  requester_email text,
  subject text not null,
  message text not null,
  confidential boolean not null default true,
  status text not null default 'received'
    check (status in ('received','in_review','prayed','closed')),
  created_at timestamptz not null default now()
);

alter table public.prayer_requests enable row level security;
revoke all on public.prayer_requests from anon, authenticated;
grant insert on public.prayer_requests to anon, authenticated;
grant select on public.prayer_requests to authenticated;

drop policy if exists "prière: dépôt public" on public.prayer_requests;
create policy "prière: dépôt public" on public.prayer_requests
  for insert to anon, authenticated
  with check (
    requester_name <> '' and length(requester_name) <= 120
    and subject <> '' and length(subject) <= 160
    and message <> '' and length(message) <= 5000
    and (requester_id is null or requester_id = (select auth.uid()))
  );

drop policy if exists "prière: consulter sa demande" on public.prayer_requests;
create policy "prière: consulter sa demande" on public.prayer_requests
  for select to authenticated
  using (requester_id = (select auth.uid()));
