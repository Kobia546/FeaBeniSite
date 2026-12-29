-- Carte de membre MC2G : numéro permanent, statut et historique de dates.
create sequence if not exists public.membership_card_number_seq;

create table if not exists public.membership_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  card_number text not null unique,
  status text not null default 'active' check (status in ('active', 'suspended', 'replaced')),
  issued_at timestamptz not null default now(),
  renewed_at timestamptz,
  replaced_at timestamptz,
  created_at timestamptz not null default now()
);

create or replace function public.assign_membership_card()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.membership_cards (user_id, card_number)
  values (new.id, 'MC2G-' || lpad(nextval('public.membership_card_number_seq')::text, 6, '0'))
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_profile_created_membership_card on public.profiles;
create trigger on_profile_created_membership_card
after insert on public.profiles for each row
execute function public.assign_membership_card();

insert into public.membership_cards (user_id, card_number)
select p.id, 'MC2G-' || lpad(nextval('public.membership_card_number_seq')::text, 6, '0')
from public.profiles p
where not exists (select 1 from public.membership_cards c where c.user_id = p.id);

alter table public.membership_cards enable row level security;
revoke all on table public.membership_cards from anon, authenticated;
grant select on table public.membership_cards to authenticated;

drop policy if exists "membre: consulter sa carte" on public.membership_cards;
create policy "membre: consulter sa carte"
on public.membership_cards for select to authenticated
using (user_id = (select auth.uid()));
