-- MC2G TV : catalogue et ordre de diffusion des vidéos
create table if not exists public.church_tv_programs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  youtube_video_id text not null,
  category text not null default 'Prédication',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint church_tv_programs_youtube_id_check check (youtube_video_id ~ '^[A-Za-z0-9_-]{11}$')
);
create index if not exists church_tv_programs_order_idx on public.church_tv_programs(is_active,sort_order,created_at);
alter table public.church_tv_programs enable row level security;
revoke all on public.church_tv_programs from anon,authenticated;
grant select on public.church_tv_programs to anon,authenticated;
grant insert,update,delete on public.church_tv_programs to authenticated;
drop policy if exists "MC2G TV public active programs" on public.church_tv_programs;
create policy "MC2G TV public active programs" on public.church_tv_programs for select to anon,authenticated using (is_active or public.mc2g_has_role(array['admin']));
drop policy if exists "MC2G TV admins manage programs" on public.church_tv_programs;
create policy "MC2G TV admins manage programs" on public.church_tv_programs for all to authenticated using (public.mc2g_has_role(array['admin'])) with check (public.mc2g_has_role(array['admin']));
notify pgrst, 'reload schema';
