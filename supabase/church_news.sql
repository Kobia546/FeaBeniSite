-- MC2G — actualités et annonces
create table if not exists public.church_news (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 180),
  excerpt text check (excerpt is null or char_length(excerpt) <= 400),
  content text not null check (char_length(content) between 10 and 12000),
  category text not null default 'Actualité' check (category in ('Actualité','Annonce','Témoignage','Information')),
  image_url text,
  published boolean not null default false,
  published_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists church_news_publication_idx on public.church_news(published, published_at desc);
alter table public.church_news enable row level security;
grant select on public.church_news to anon, authenticated;
grant insert, update, delete on public.church_news to authenticated;
drop policy if exists "actualités publiées visibles" on public.church_news;
create policy "actualités publiées visibles" on public.church_news
 for select to anon, authenticated
 using (published = true or public.mc2g_has_role(array['admin','content_manager']));
drop policy if exists "responsables gérer actualités" on public.church_news;
create policy "responsables gérer actualités" on public.church_news
 for all to authenticated
 using (public.mc2g_has_role(array['admin','content_manager']))
 with check (public.mc2g_has_role(array['admin','content_manager']));
