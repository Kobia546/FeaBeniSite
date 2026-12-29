-- MC2G — Activation complète du calendrier public
-- Migration idempotente : crée/répare la table sans supprimer les événements existants.

create table if not exists public.church_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'Événement spécial',
  description text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  location text,
  image_url text,
  published boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.church_events
  add column if not exists category text not null default 'Événement spécial',
  add column if not exists description text,
  add column if not exists starts_at timestamptz,
  add column if not exists ends_at timestamptz,
  add column if not exists location text,
  add column if not exists image_url text,
  add column if not exists published boolean not null default false,
  add column if not exists created_by uuid references auth.users(id) on delete set null,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

alter table public.church_events
  drop constraint if exists church_events_category_check;
alter table public.church_events
  add constraint church_events_category_check
  check (category in ('Culte','Conférence','Formation','Prière','Événement spécial'));

create index if not exists church_events_public_date_idx
  on public.church_events (starts_at) where published = true;
create index if not exists church_events_category_public_date_idx
  on public.church_events (category, starts_at) where published = true;

alter table public.church_events enable row level security;
grant select on public.church_events to anon, authenticated;
grant insert, update, delete on public.church_events to authenticated;

drop policy if exists "événements publiés visibles" on public.church_events;
drop policy if exists "responsables gérer événements" on public.church_events;
drop policy if exists "public read published church events" on public.church_events;
drop policy if exists "authorized staff manage church events" on public.church_events;

create policy "public read published church events"
on public.church_events for select to anon, authenticated
using (published = true or public.mc2g_has_role(array['admin','content_manager']));

create policy "authorized staff manage church events"
on public.church_events for all to authenticated
using (public.mc2g_has_role(array['admin','content_manager']))
with check (public.mc2g_has_role(array['admin','content_manager']));

notify pgrst, 'reload schema';
