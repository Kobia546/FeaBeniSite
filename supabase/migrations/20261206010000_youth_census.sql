-- MC2G - Fiche officielle de recensement des jeunes
create table if not exists public.youth_census (
 id uuid primary key default gen_random_uuid(),
 full_name text not null,
 gender text not null check (gender in ('Masculin','Féminin')),
 birth_date date not null,
 phone text not null,
 residence text not null,
 marital_status text not null,
 education_level text not null,
 current_situation text[] not null default '{}',
 current_activity text not null,
 ministry text not null,
 created_at timestamptz not null default now()
);
create index if not exists youth_census_created_at_idx on public.youth_census(created_at desc);
alter table public.youth_census enable row level security;
grant insert on public.youth_census to anon, authenticated;
grant select on public.youth_census to authenticated;
drop policy if exists "Public can submit youth census" on public.youth_census;
create policy "Public can submit youth census" on public.youth_census
 for insert to anon, authenticated with check (
  length(trim(full_name)) between 2 and 180
  and gender in ('Masculin','Féminin') and birth_date <= current_date
  and length(trim(phone)) between 8 and 30
  and length(trim(residence)) between 2 and 180
  and length(trim(marital_status)) between 2 and 80
  and length(trim(education_level)) between 2 and 100
  and cardinality(current_situation) > 0
  and length(trim(current_activity)) between 2 and 220
  and length(trim(ministry)) between 2 and 180
 );
drop policy if exists "Only admins can read youth census" on public.youth_census;
create policy "Only admins can read youth census" on public.youth_census
 for select to authenticated using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
 );
