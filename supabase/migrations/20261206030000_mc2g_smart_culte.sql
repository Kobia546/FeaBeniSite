-- MC2G SMART CULTE : services et séquences de projection
create table if not exists public.mc2g_smart_culte_services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  service_date date not null,
  starts_at time not null default '08:00',
  status text not null default 'draft'
    check (status in ('draft','scheduled','live','completed','cancelled')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists mc2g_smart_culte_services_date_idx
  on public.mc2g_smart_culte_services(service_date desc, starts_at);

create table if not exists public.mc2g_smart_culte_sequences (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references public.mc2g_smart_culte_services(id) on delete cascade,
  position integer not null default 0,
  sequence_type text not null
    check (sequence_type in ('welcome','song','scripture','prayer','announcement','image','video','sermon','closing')),
  title text not null,
  body text,
  media_url text,
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  auto_advance boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists mc2g_smart_culte_sequences_order_idx
  on public.mc2g_smart_culte_sequences(service_id, position);

alter table public.mc2g_smart_culte_services enable row level security;
alter table public.mc2g_smart_culte_sequences enable row level security;

grant select on public.mc2g_smart_culte_services to anon, authenticated;
grant insert, update, delete on public.mc2g_smart_culte_services to authenticated;
grant select on public.mc2g_smart_culte_sequences to anon, authenticated;
grant insert, update, delete on public.mc2g_smart_culte_sequences to authenticated;

drop policy if exists "MC2G Smart Culte public active services" on public.mc2g_smart_culte_services;
create policy "MC2G Smart Culte public active services"
  on public.mc2g_smart_culte_services for select to anon, authenticated
  using (status = 'live');

drop policy if exists "MC2G Smart Culte admin manage services" on public.mc2g_smart_culte_services;
create policy "MC2G Smart Culte admin manage services"
  on public.mc2g_smart_culte_services for all to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

drop policy if exists "MC2G Smart Culte public live sequences" on public.mc2g_smart_culte_sequences;
create policy "MC2G Smart Culte public live sequences"
  on public.mc2g_smart_culte_sequences for select to anon, authenticated
  using (exists (
    select 1 from public.mc2g_smart_culte_services s
    where s.id = service_id and s.status = 'live'
  ));

drop policy if exists "MC2G Smart Culte admin manage sequences" on public.mc2g_smart_culte_sequences;
create policy "MC2G Smart Culte admin manage sequences"
  on public.mc2g_smart_culte_sequences for all to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

notify pgrst, 'reload schema';
