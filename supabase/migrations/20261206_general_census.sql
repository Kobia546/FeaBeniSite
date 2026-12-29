-- Recensement général MC2G
create table if not exists public.general_census (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(trim(full_name)) between 2 and 160),
  category text not null check (category in ('member','visitor','passing')),
  department text,
  residence text,
  phone text,
  attendance_reason text not null check (attendance_reason in ('culte','programme','formation','seminaire','rendez_vous_prophete')),
  detail text,
  created_at timestamptz not null default now(),
  constraint general_census_reason_detail check (
    (attendance_reason = 'programme' and nullif(trim(detail),'') is not null)
    or (attendance_reason = 'formation' and nullif(trim(detail),'') is not null)
    or (attendance_reason = 'seminaire' and nullif(trim(detail),'') is not null)
    or (attendance_reason in ('culte','rendez_vous_prophete') and detail is null)
  ),
  constraint general_census_nonmember_contact check (
    category = 'member' or (nullif(trim(residence),'') is not null and nullif(trim(phone),'') is not null)
  )
);
create index if not exists general_census_created_at_idx on public.general_census(created_at desc);
create index if not exists general_census_reason_idx on public.general_census(attendance_reason, created_at desc);
alter table public.general_census enable row level security;
revoke all on public.general_census from anon, authenticated;
grant insert on public.general_census to anon;
grant select on public.general_census to authenticated;
drop policy if exists "Public can submit general census" on public.general_census;
create policy "Public can submit general census" on public.general_census
for insert to anon with check (true);
drop policy if exists "Admins can view general census" on public.general_census;
create policy "Admins can view general census" on public.general_census
for select to authenticated using (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);
