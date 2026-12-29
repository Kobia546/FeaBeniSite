-- MC2G TV : prise en charge des fichiers vidéo téléversés
alter table public.church_tv_programs
  alter column youtube_video_id drop not null;
alter table public.church_tv_programs
  drop constraint if exists church_tv_programs_youtube_id_check;
alter table public.church_tv_programs
  add column if not exists media_url text,
  add column if not exists media_path text,
  add column if not exists source_type text not null default 'youtube';

alter table public.church_tv_programs
  add constraint church_tv_programs_source_check
  check (
    (source_type = 'youtube' and youtube_video_id is not null and youtube_video_id ~ '^[A-Za-z0-9_-]{11}$')
    or
    (source_type = 'upload' and media_url is not null and media_path is not null)
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('mc2g-tv-videos', 'mc2g-tv-videos', true, 104857600, array['video/mp4','video/webm','video/quicktime'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "MC2G TV admins upload videos" on storage.objects;
create policy "MC2G TV admins upload videos"
on storage.objects for insert to authenticated
with check (bucket_id = 'mc2g-tv-videos' and public.mc2g_has_role(array['admin']));

drop policy if exists "MC2G TV admins update videos" on storage.objects;
create policy "MC2G TV admins update videos"
on storage.objects for update to authenticated
using (bucket_id = 'mc2g-tv-videos' and public.mc2g_has_role(array['admin']))
with check (bucket_id = 'mc2g-tv-videos' and public.mc2g_has_role(array['admin']));

drop policy if exists "MC2G TV admins delete videos" on storage.objects;
create policy "MC2G TV admins delete videos"
on storage.objects for delete to authenticated
using (bucket_id = 'mc2g-tv-videos' and public.mc2g_has_role(array['admin']));

drop policy if exists "MC2G TV public read videos" on storage.objects;
create policy "MC2G TV public read videos"
on storage.objects for select to public
using (bucket_id = 'mc2g-tv-videos');

notify pgrst, 'reload schema';
