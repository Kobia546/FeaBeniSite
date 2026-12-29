alter table public.membership_cards
 add column if not exists baptism_status text not null default 'not_baptized'
 check (baptism_status in ('not_baptized','in_preparation','baptized')),
 add column if not exists baptized_at timestamptz;
alter table public.membership_cards enable row level security;
grant update (baptism_status,baptized_at) on public.membership_cards to authenticated;
drop policy if exists "administrateurs: consulter les cartes pour baptême" on public.membership_cards;
create policy "administrateurs: consulter les cartes pour baptême" on public.membership_cards for select to authenticated
using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='admin'));
drop policy if exists "administrateurs: gérer les statuts de baptême" on public.membership_cards;
create policy "administrateurs: gérer les statuts de baptême" on public.membership_cards for update to authenticated
using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='admin'))
with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='admin'));
