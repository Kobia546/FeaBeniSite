-- Chambre de prière virtuelle MC2G
create table if not exists public.prayer_room_audios (
 id uuid primary key default gen_random_uuid(), title text not null check(char_length(title) between 2 and 180),
 description text, category text not null default 'Prière guidée', audio_url text not null,
 duration_seconds integer, sort_order integer not null default 0, is_published boolean not null default false,
 created_by uuid references auth.users(id) on delete set null, created_at timestamptz not null default now()
);
create table if not exists public.prayer_room_readings (
 id uuid primary key default gen_random_uuid(), title text not null check(char_length(title) between 2 and 180),
 reference text not null, content text not null, reflection text, prayer text,
 reading_date date not null default current_date, is_published boolean not null default false,
 created_by uuid references auth.users(id) on delete set null, created_at timestamptz not null default now()
);
create table if not exists public.prayer_room_meditations (
 id uuid primary key default gen_random_uuid(), title text not null check(char_length(title) between 2 and 180),
 summary text, content text not null, scripture_reference text, is_published boolean not null default false,
 created_by uuid references auth.users(id) on delete set null, created_at timestamptz not null default now()
);
create table if not exists public.prayer_room_programs (
 id uuid primary key default gen_random_uuid(), title text not null check(char_length(title) between 2 and 180),
 description text, theme text, starts_at timestamptz not null, ends_at timestamptz, meeting_url text,
 is_published boolean not null default false, created_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now(), constraint prayer_room_program_dates check(ends_at is null or ends_at>=starts_at)
);
create index if not exists prayer_room_audios_public_idx on public.prayer_room_audios(is_published,sort_order,created_at desc);
create index if not exists prayer_room_readings_public_idx on public.prayer_room_readings(is_published,reading_date desc);
create index if not exists prayer_room_meditations_public_idx on public.prayer_room_meditations(is_published,created_at desc);
create index if not exists prayer_room_programs_public_idx on public.prayer_room_programs(is_published,starts_at);
alter table public.prayer_room_audios enable row level security;
alter table public.prayer_room_readings enable row level security;
alter table public.prayer_room_meditations enable row level security;
alter table public.prayer_room_programs enable row level security;
do $$
declare t text;
begin
 foreach t in array array['prayer_room_audios','prayer_room_readings','prayer_room_meditations','prayer_room_programs'] loop
  execute format('drop policy if exists %I on public.%I',t||'_public_read',t);
  execute format('create policy %I on public.%I for select to anon,authenticated using(is_published=true)',t||'_public_read',t);
  execute format('drop policy if exists %I on public.%I',t||'_admin_manage',t);
  execute format('create policy %I on public.%I for all to authenticated using(exists(select 1 from public.profiles p where p.id=auth.uid() and p.role=''admin'') or exists(select 1 from public.mc2g_module_permissions mp where mp.user_id=auth.uid() and mp.module_key=''prayer_room'' and mp.can_manage=true)) with check(exists(select 1 from public.profiles p where p.id=auth.uid() and p.role=''admin'') or exists(select 1 from public.mc2g_module_permissions mp where mp.user_id=auth.uid() and mp.module_key=''prayer_room'' and mp.can_manage=true))',t||'_admin_manage',t);
 end loop;
end $$;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('prayer-room-audio','prayer-room-audio',true,52428800,array['audio/mpeg','audio/mp4','audio/aac','audio/wav','audio/x-wav','audio/ogg','audio/webm'])
on conflict(id) do update set public=true,file_size_limit=52428800,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists prayer_room_audio_public_read on storage.objects;
create policy prayer_room_audio_public_read on storage.objects for select to anon,authenticated using(bucket_id='prayer-room-audio');
drop policy if exists prayer_room_audio_admin_insert on storage.objects;
create policy prayer_room_audio_admin_insert on storage.objects for insert to authenticated with check(bucket_id='prayer-room-audio' and (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin') or exists(select 1 from public.mc2g_module_permissions mp where mp.user_id=auth.uid() and mp.module_key='prayer_room' and mp.can_manage=true)));
drop policy if exists prayer_room_audio_admin_delete on storage.objects;
create policy prayer_room_audio_admin_delete on storage.objects for delete to authenticated using(bucket_id='prayer-room-audio' and (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin') or exists(select 1 from public.mc2g_module_permissions mp where mp.user_id=auth.uid() and mp.module_key='prayer_room' and mp.can_manage=true)));
