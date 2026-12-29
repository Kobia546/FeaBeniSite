-- Profil membre enrichi pour la carte officielle MC2G
alter table public.profiles
  add column if not exists gender text,
  add column if not exists nationality text,
  add column if not exists profession text,
  add column if not exists address text,
  add column if not exists photo_url text;

alter table public.profiles
  drop constraint if exists profiles_gender_check;
alter table public.profiles
  add constraint profiles_gender_check
  check (gender is null or gender in ('M','F','Autre','Non renseigné'));

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('member-photos','member-photos',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=true,file_size_limit=5242880,allowed_mime_types=array['image/jpeg','image/png','image/webp'];

drop policy if exists "member photos public read" on storage.objects;
create policy "member photos public read" on storage.objects for select using (bucket_id='member-photos');

drop policy if exists "members upload own photo" on storage.objects;
create policy "members upload own photo" on storage.objects for insert to authenticated
with check (bucket_id='member-photos' and (storage.foldername(name))[1]=auth.uid()::text);

drop policy if exists "members update own photo" on storage.objects;
create policy "members update own photo" on storage.objects for update to authenticated
using (bucket_id='member-photos' and (storage.foldername(name))[1]=auth.uid()::text)
with check (bucket_id='member-photos' and (storage.foldername(name))[1]=auth.uid()::text);

drop policy if exists "members delete own photo" on storage.objects;
create policy "members delete own photo" on storage.objects for delete to authenticated
using (bucket_id='member-photos' and (storage.foldername(name))[1]=auth.uid()::text);

notify pgrst, 'reload schema';
