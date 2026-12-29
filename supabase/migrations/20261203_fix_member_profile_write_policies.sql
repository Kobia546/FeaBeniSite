alter table public.profiles enable row level security;
drop policy if exists "members update own profile" on public.profiles;
create policy "members update own profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
drop policy if exists "members insert own profile" on public.profiles;
create policy "members insert own profile" on public.profiles for insert to authenticated with check (id = auth.uid());
notify pgrst, 'reload schema';