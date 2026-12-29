-- MC2G — profils et cartes de membre permanentes
-- Migration idempotente : ne supprime aucune donnée existante.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  department text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists full_name text,
  add column if not exists phone text,
  add column if not exists department text,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

alter table public.profiles enable row level security;
revoke all on public.profiles from anon;
grant select, update on public.profiles to authenticated;

drop policy if exists "profil: consulter le sien" on public.profiles;
create policy "profil: consulter le sien" on public.profiles
  for select to authenticated using (id = (select auth.uid()));

drop policy if exists "profil: modifier le sien" on public.profiles;
create policy "profil: modifier le sien" on public.profiles
  for update to authenticated using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create or replace function public.create_mc2g_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, nullif(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do update
    set full_name = coalesce(public.profiles.full_name, excluded.full_name);
  return new;
end;
$$;

drop trigger if exists mc2g_auth_user_profile on auth.users;
create trigger mc2g_auth_user_profile
  after insert on auth.users
  for each row execute function public.create_mc2g_profile();

create sequence if not exists public.membership_card_number_seq;

create table if not exists public.membership_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  card_number text not null unique,
  status text not null default 'active'
    check (status in ('active', 'suspended', 'replaced')),
  issued_at timestamptz not null default now(),
  renewed_at timestamptz,
  replaced_at timestamptz,
  created_at timestamptz not null default now()
);

create or replace function public.assign_mc2g_membership_card()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.membership_cards (user_id, card_number)
  values (
    new.id,
    'MC2G-' || lpad(nextval('public.membership_card_number_seq')::text, 6, '0')
  )
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists mc2g_profile_membership_card on public.profiles;
create trigger mc2g_profile_membership_card
  after insert on public.profiles
  for each row execute function public.assign_mc2g_membership_card();

-- Rattrapage des comptes déjà créés avant l'installation de cette migration.
insert into public.profiles (id, full_name)
select u.id, nullif(u.raw_user_meta_data ->> 'full_name', '')
from auth.users u
on conflict (id) do nothing;

insert into public.membership_cards (user_id, card_number)
select p.id,
       'MC2G-' || lpad(nextval('public.membership_card_number_seq')::text, 6, '0')
from public.profiles p
where not exists (
  select 1 from public.membership_cards c where c.user_id = p.id
);

alter table public.membership_cards enable row level security;
revoke all on public.membership_cards from anon, authenticated;
grant select on public.membership_cards to authenticated;

drop policy if exists "membre: consulter sa carte" on public.membership_cards;
create policy "membre: consulter sa carte" on public.membership_cards
  for select to authenticated
  using (user_id = (select auth.uid()));
