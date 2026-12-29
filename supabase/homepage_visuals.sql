-- MC2G — bibliothèque des visuels de la page d'accueil
create table if not exists public.homepage_visuals (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  image_path text not null,
  placement text not null default 'gallery'
    check (placement in ('hero','gallery','event')),
  alt_text text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.homepage_visuals enable row level security;
revoke all on public.homepage_visuals from anon, authenticated;
grant select on public.homepage_visuals to anon, authenticated;
grant insert, update, delete on public.homepage_visuals to authenticated;

drop policy if exists "visuels actifs visibles" on public.homepage_visuals;
create policy "visuels actifs visibles" on public.homepage_visuals
  for select to anon, authenticated
  using (is_active = true or public.mc2g_has_role(array['admin']));

drop policy if exists "admin gérer visuels" on public.homepage_visuals;
create policy "admin gérer visuels" on public.homepage_visuals
  for all to authenticated
  using (public.mc2g_has_role(array['admin']))
  with check (public.mc2g_has_role(array['admin']));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('homepage-visuals', 'homepage-visuals', true, 10485760,
  array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set
  public = true,
  file_size_limit = 10485760,
  allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "visuels publics lecture" on storage.objects;
create policy "visuels publics lecture" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'homepage-visuals');

drop policy if exists "admin téléverser visuels" on storage.objects;
create policy "admin téléverser visuels" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'homepage-visuals'
    and public.mc2g_has_role(array['admin'])
  );

drop policy if exists "admin modifier visuels stockés" on storage.objects;
create policy "admin modifier visuels stockés" on storage.objects
  for update to authenticated
  using (bucket_id = 'homepage-visuals' and public.mc2g_has_role(array['admin']))
  with check (bucket_id = 'homepage-visuals' and public.mc2g_has_role(array['admin']));

drop policy if exists "admin supprimer visuels stockés" on storage.objects;
create policy "admin supprimer visuels stockés" on storage.objects
  for delete to authenticated
  using (bucket_id = 'homepage-visuals' and public.mc2g_has_role(array['admin']));

-- Reassert public visibility for active homepage visuals and uploaded image objects.
DROP POLICY IF EXISTS "visuels actifs visibles" ON public.homepage_visuals;
CREATE POLICY "visuels actifs visibles"
ON public.homepage_visuals FOR SELECT TO anon, authenticated
USING (is_active = true OR public.mc2g_has_role(ARRAY['admin']));

DROP POLICY IF EXISTS "visuels publics lecture" ON storage.objects;
CREATE POLICY "visuels publics lecture"
ON storage.objects FOR SELECT TO anon, authenticated
USING (bucket_id = 'homepage-visuals');

-- Public bucket is required for getPublicUrl() images to render for every visitor.
UPDATE storage.buckets
SET public = true
WHERE id = 'homepage-visuals';
