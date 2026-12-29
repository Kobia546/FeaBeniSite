-- MC2G — dons déclarés par les membres et validation par l'administration
create table if not exists public.church_donations (
 id uuid primary key default gen_random_uuid(),
 donor_id uuid not null references auth.users(id) on delete cascade,
 donor_name text not null,
 amount numeric(14,2) not null check (amount > 0),
 currency text not null default 'XOF' check (currency = 'XOF'),
 payment_method text not null check (payment_method in ('orange_money','mtn_momo','wave')),
 payment_reference text,
 donation_date date not null default current_date,
 purpose text,
 status text not null default 'pending' check (status in ('pending','verified','rejected')),
 admin_note text,
 created_at timestamptz not null default now(),
 reviewed_at timestamptz
);
create index if not exists church_donations_donor_created_idx on public.church_donations(donor_id,created_at desc);
create index if not exists church_donations_status_created_idx on public.church_donations(status,created_at desc);
alter table public.church_donations enable row level security;
revoke all on public.church_donations from anon,authenticated;
grant select,insert on public.church_donations to authenticated;
grant select,update on public.church_donations to authenticated;
drop policy if exists "donations_read_own_or_admin" on public.church_donations;
create policy "donations_read_own_or_admin" on public.church_donations for select to authenticated
 using (donor_id=(select auth.uid()) or public.mc2g_has_role(array['admin']));
drop policy if exists "donations_insert_own_pending" on public.church_donations;
create policy "donations_insert_own_pending" on public.church_donations for insert to authenticated
 with check (donor_id=(select auth.uid()) and status='pending' and amount>0 and donor_name<>'');
drop policy if exists "donations_admin_review" on public.church_donations;
create policy "donations_admin_review" on public.church_donations for update to authenticated
 using (public.mc2g_has_role(array['admin'])) with check (public.mc2g_has_role(array['admin']));
