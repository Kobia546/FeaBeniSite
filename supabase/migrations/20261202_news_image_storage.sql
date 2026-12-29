-- MC2G — stockage des images d'actualités et annonces
-- Bucket public pour afficher les visuels sur le site.
-- Seuls les administrateurs et responsables de contenu peuvent envoyer/modifier/supprimer.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'mc2g-news-images',
  'mc2g-news-images',
  true,
  5242880,
  array['image/jpeg','image/png','image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view MC2G news images" on storage.objects;
create policy "Public can view MC2G news images"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'mc2g-news-images');

drop policy if exists "MC2G editors upload news images" on storage.objects;
create policy "MC2G editors upload news images"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'mc2g-news-images'
  and public.mc2g_has_role(array['admin','content_manager'])
);

drop policy if exists "MC2G editors update news images" on storage.objects;
create policy "MC2G editors update news images"
on storage.objects for update
to authenticated
using (
  bucket_id = 'mc2g-news-images'
  and public.mc2g_has_role(array['admin','content_manager'])
)
with check (
  bucket_id = 'mc2g-news-images'
  and public.mc2g_has_role(array['admin','content_manager'])
);

drop policy if exists "MC2G editors delete news images" on storage.objects;
create policy "MC2G editors delete news images"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'mc2g-news-images'
  and public.mc2g_has_role(array['admin','content_manager'])
);
