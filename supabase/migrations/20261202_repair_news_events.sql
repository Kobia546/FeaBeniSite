-- MC2G — réparation du schéma Actualités & Événements
-- À exécuter une seule fois dans Supabase > SQL Editor.
-- Migration idempotente : conserve les données déjà présentes.

-- Le rôle est utilisé par les politiques RLS des deux modules.
alter table public.profiles
  add column if not exists role text not null default 'member';

create or replace function public.mc2g_has_role(allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role = any(allowed_roles)
  );
$$;

revoke all on function public.mc2g_has_role(text[]) from public, anon;
grant execute on function public.mc2g_has_role(text[]) to authenticated;

-- Actualités et annonces : la table manquante signalée par PostgREST (PGRST205).
create table if not exists public.church_news (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 180),
  excerpt text check (excerpt is null or char_length(excerpt) <= 400),
  content text not null check (char_length(content) between 10 and 12000),
  category text not null default 'Actualité'
    check (category in ('Actualité','Annonce','Témoignage','Information')),
  image_url text,
  published boolean not null default false,
  published_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists church_news_publication_idx
  on public.church_news(published, published_at desc);

alter table public.church_news enable row level security;
grant select on public.church_news to anon, authenticated;
grant insert, update, delete on public.church_news to authenticated;

drop policy if exists "actualités publiées visibles" on public.church_news;
create policy "actualités publiées visibles" on public.church_news
  for select to anon, authenticated
  using (published = true or public.mc2g_has_role(array['admin','content_manager']));

drop policy if exists "responsables gérer actualités" on public.church_news;
create policy "responsables gérer actualités" on public.church_news
  for all to authenticated
  using (public.mc2g_has_role(array['admin','content_manager']))
  with check (public.mc2g_has_role(array['admin','content_manager']));

-- Événements : ajouter la colonne manquante signalée par PostgreSQL (42703).
alter table public.church_events
  add column if not exists category text not null default 'Événement spécial';

alter table public.church_events
  drop constraint if exists church_events_category_check;

alter table public.church_events
  add constraint church_events_category_check
  check (category in ('Culte','Conférence','Formation','Prière','Événement spécial'));

alter table public.church_events enable row level security;
grant select on public.church_events to anon, authenticated;
grant insert, update, delete on public.church_events to authenticated;

drop policy if exists "événements publiés visibles" on public.church_events;
create policy "événements publiés visibles" on public.church_events
  for select to anon, authenticated
  using (published = true or public.mc2g_has_role(array['admin','content_manager']));

drop policy if exists "responsables gérer événements" on public.church_events;
create policy "responsables gérer événements" on public.church_events
  for all to authenticated
  using (public.mc2g_has_role(array['admin','content_manager']))
  with check (public.mc2g_has_role(array['admin','content_manager']));

create index if not exists church_events_category_public_date_idx
  on public.church_events (category, starts_at)
  where published = true;

-- Demander à PostgREST de recharger immédiatement son cache de schéma.
notify pgrst, 'reload schema';
