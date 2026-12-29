-- MC2G : carrousels multi-images et vidéos courtes du leader
-- Les visuels existants sont conservés et deviennent des médias de type image.

alter table public.homepage_visuals
  drop constraint if exists homepage_visuals_placement_check;

alter table public.homepage_visuals
  add constraint homepage_visuals_placement_check
  check (placement in ('hero','gallery','event','leader'));

alter table public.homepage_visuals
  add column if not exists media_type text not null default 'image';

alter table public.homepage_visuals
  drop constraint if exists homepage_visuals_media_type_check;

alter table public.homepage_visuals
  add constraint homepage_visuals_media_type_check
  check (media_type in ('image','video'));

update public.homepage_visuals set media_type='image' where media_type is null;

update storage.buckets
set public=true,
    file_size_limit=52428800,
    allowed_mime_types=array['image/jpeg','image/png','image/webp','video/mp4','video/webm','video/quicktime']
where id='homepage-visuals';

notify pgrst, 'reload schema';
