create table if not exists public.church_tv_schedule (
 id uuid primary key default gen_random_uuid(),
 program_id uuid not null references public.church_tv_programs(id) on delete cascade,
 day_of_week smallint not null check (day_of_week between 0 and 6),
 start_time time not null,
 end_time time not null,
 is_active boolean not null default true,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint church_tv_schedule_valid_time check (end_time > start_time)
);
create index if not exists church_tv_schedule_day_time_idx on public.church_tv_schedule(day_of_week,start_time) where is_active=true;
alter table public.church_tv_schedule enable row level security;
grant select on public.church_tv_schedule to anon, authenticated;
grant insert, update, delete on public.church_tv_schedule to authenticated;
drop policy if exists "MC2G TV public schedule read" on public.church_tv_schedule;
create policy "MC2G TV public schedule read" on public.church_tv_schedule for select to anon, authenticated using (is_active=true);
drop policy if exists "MC2G TV admins manage schedule" on public.church_tv_schedule;
create policy "MC2G TV admins manage schedule" on public.church_tv_schedule for all to authenticated using (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin')) with check (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));
notify pgrst, 'reload schema';
