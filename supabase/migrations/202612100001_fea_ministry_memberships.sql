-- FEA BENIDEDIEU Ministries: public membership requests
create table if not exists public.fea_ministry_memberships (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text,
  phone text not null,
  country text not null,
  city text,
  membership_type text not null check (membership_type in ('Membre actif','Partenaire particulier','Partenaire institutionnel')),
  motivation text not null,
  preferred_service text,
  contact_consent boolean not null default false check (contact_consent = true),
  status text not null default 'new' check (status in ('new','in_review','contacted','accepted','declined')),
  created_at timestamptz not null default now()
);

alter table public.fea_ministry_memberships enable row level security;

drop policy if exists "Public can submit FEA membership requests" on public.fea_ministry_memberships;
create policy "Public can submit FEA membership requests"
  on public.fea_ministry_memberships for insert to anon, authenticated
  with check (contact_consent = true);

drop policy if exists "Admins can view FEA membership requests" on public.fea_ministry_memberships;
create policy "Admins can view FEA membership requests"
  on public.fea_ministry_memberships for select to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

drop policy if exists "Admins can update FEA membership requests" on public.fea_ministry_memberships;
create policy "Admins can update FEA membership requests"
  on public.fea_ministry_memberships for update to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

grant insert on public.fea_ministry_memberships to anon, authenticated;
grant select, update on public.fea_ministry_memberships to authenticated;
