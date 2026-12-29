-- MC2G — calendrier et événements
-- Les événements publiés sont visibles par tous. La gestion sera réservée aux responsables via les rôles d'administration.
create table if not exists public.church_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  location text,
  image_url text,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint church_events_title_length check (length(trim(title)) between 1 and 160),
  constraint church_events_description_length check (description is null or length(description) <= 5000),
  constraint church_events_dates check (ends_at is null or ends_at >= starts_at)
);

create index if not exists church_events_public_date_idx
  on public.church_events (starts_at) where published = true;

alter table public.church_events enable row level security;
revoke all on public.church_events from anon, authenticated;
grant select on public.church_events to anon, authenticated;

drop policy if exists "événements publiés visibles" on public.church_events;
create policy "événements publiés visibles" on public.church_events
  for select to anon, authenticated
  using (published = true);
