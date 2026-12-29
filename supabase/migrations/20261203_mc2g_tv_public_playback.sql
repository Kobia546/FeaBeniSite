-- MC2G TV : garantir la lecture publique sans session membre
grant usage on schema public to anon, authenticated;
grant select on public.church_tv_programs to anon, authenticated;

alter table public.church_tv_programs enable row level security;

drop policy if exists "MC2G TV public active programs" on public.church_tv_programs;
create policy "MC2G TV public active programs"
on public.church_tv_programs
for select
to anon, authenticated
using (is_active = true);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('mc2g-tv-videos', 'mc2g-tv-videos', true, 104857600, array['video/mp4','video/webm','video/quicktime'])
on conflict (id) do update set public = true;

drop policy if exists "MC2G TV public read videos" on storage.objects;
create policy "MC2G TV public read videos"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'mc2g-tv-videos');

notify pgrst, 'reload schema';
