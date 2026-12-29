-- MC2G : séminaires et conférences en ligne réservés aux membres inscrits
create table if not exists public.church_seminars (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  capacity integer check (capacity is null or capacity > 0),
  published boolean not null default false,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint church_seminars_dates_check check (ends_at is null or ends_at > starts_at)
);

create table if not exists public.church_seminar_registrations (
  id uuid primary key default gen_random_uuid(),
  seminar_id uuid not null references public.church_seminars(id) on delete cascade,
  member_id uuid not null references auth.users(id) on delete cascade,
  registered_at timestamptz not null default now(),
  unique (seminar_id, member_id)
);

-- Le lien privé de visioconférence est isolé des informations publiques.
create table if not exists public.church_seminar_links (
  seminar_id uuid primary key references public.church_seminars(id) on delete cascade,
  meeting_url text not null,
  updated_at timestamptz not null default now()
);

alter table public.church_seminars enable row level security;
alter table public.church_seminar_registrations enable row level security;
alter table public.church_seminar_links enable row level security;

drop policy if exists "seminars public published read" on public.church_seminars;
create policy "seminars public published read" on public.church_seminars
for select to anon, authenticated using (published = true or exists (
  select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
));

drop policy if exists "seminars admin manage" on public.church_seminars;
create policy "seminars admin manage" on public.church_seminars
for all to authenticated using (exists (
  select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
)) with check (exists (
  select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
));

drop policy if exists "seminar registrations own read" on public.church_seminar_registrations;
create policy "seminar registrations own read" on public.church_seminar_registrations
for select to authenticated using (member_id = auth.uid() or exists (
  select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
));

drop policy if exists "seminar registrations member signup" on public.church_seminar_registrations;
create policy "seminar registrations member signup" on public.church_seminar_registrations
for insert to authenticated with check (
  member_id = auth.uid()
  and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'member')
  and exists (
    select 1 from public.church_seminars s where s.id = seminar_id and s.published = true and s.starts_at > now()
  )
);

drop policy if exists "seminar links registered access" on public.church_seminar_links;
create policy "seminar links registered access" on public.church_seminar_links
for select to authenticated using (
  exists (select 1 from public.church_seminar_registrations r where r.seminar_id = church_seminar_links.seminar_id and r.member_id = auth.uid())
  or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);

drop policy if exists "seminar links admin manage" on public.church_seminar_links;
create policy "seminar links admin manage" on public.church_seminar_links
for all to authenticated using (exists (
  select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
)) with check (exists (
  select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
));

grant select on public.church_seminars to anon, authenticated;
grant insert, update, delete on public.church_seminars to authenticated;
grant select, insert on public.church_seminar_registrations to authenticated;
grant select, insert, update, delete on public.church_seminar_links to authenticated;
notify pgrst, 'reload schema';
