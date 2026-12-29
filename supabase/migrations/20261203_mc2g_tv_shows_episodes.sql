alter table public.church_tv_programs
  add column if not exists show_name text,
  add column if not exists episode_title text,
  add column if not exists episode_number integer,
  add column if not exists scheduled_at timestamptz;

update public.church_tv_programs
set show_name = coalesce(show_name, category, 'Émission spéciale'),
    episode_title = coalesce(episode_title, title)
where show_name is null or episode_title is null;

alter table public.church_tv_programs
  alter column show_name set default 'Émission spéciale',
  alter column episode_title set default '';

create index if not exists church_tv_programs_show_name_idx
  on public.church_tv_programs (show_name);
create index if not exists church_tv_programs_scheduled_at_idx
  on public.church_tv_programs (scheduled_at);
notify pgrst, 'reload schema';
