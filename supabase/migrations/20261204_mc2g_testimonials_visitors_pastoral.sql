-- MC2G — Témoignages, accueil des visiteurs et accompagnement pastoral
-- Les demandes personnelles restent privées. Les témoignages sont modérés avant publication.

create table if not exists public.church_testimonials (
  id uuid primary key default gen_random_uuid(),
  author_name text,
  category text not null default 'Témoignage personnel'
    check (category in ('Guérison','Restauration','Délivrance','Bénédiction','Transformation','Témoignage personnel','Autre')),
  title text not null check (char_length(title) between 3 and 160),
  content text not null check (char_length(content) between 20 and 6000),
  is_anonymous boolean not null default false,
  consent_publication boolean not null default false check (consent_publication = true),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint testimonial_author_name_check check (is_anonymous or (author_name is not null and char_length(author_name) between 2 and 120))
);
create index if not exists church_testimonials_public_idx on public.church_testimonials(status,published_at desc);

create table if not exists public.church_visitors (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  phone text not null check (char_length(phone) between 6 and 40),
  email text check (email is null or char_length(email) <= 254),
  visit_date date not null default current_date,
  first_visit boolean not null default true,
  preferred_contact text not null default 'WhatsApp' check (preferred_contact in ('Téléphone','WhatsApp','E-mail')),
  message text check (message is null or char_length(message) <= 1500),
  status text not null default 'new' check (status in ('new','contacted','follow_up','completed')),
  follow_up_notes text,
  assigned_to uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists church_visitors_status_idx on public.church_visitors(status,created_at desc);

create table if not exists public.church_pastoral_requests (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  phone text not null check (char_length(phone) between 6 and 40),
  email text check (email is null or char_length(email) <= 254),
  request_type text not null check (request_type in ('Rendez-vous pastoral','Écoute et conseil','Famille et couple','Difficulté personnelle','Soutien spirituel','Autre')),
  preferred_contact text not null default 'Téléphone' check (preferred_contact in ('Téléphone','WhatsApp','E-mail')),
  availability text check (availability is null or char_length(availability) <= 500),
  message text not null check (char_length(message) between 10 and 5000),
  confidential boolean not null default true,
  status text not null default 'new' check (status in ('new','contacted','scheduled','in_progress','closed')),
  internal_notes text,
  assigned_to uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists church_pastoral_status_idx on public.church_pastoral_requests(status,created_at desc);

alter table public.church_testimonials enable row level security;
alter table public.church_visitors enable row level security;
alter table public.church_pastoral_requests enable row level security;

revoke all on public.church_testimonials, public.church_visitors, public.church_pastoral_requests from anon, authenticated;
grant select on public.church_testimonials to anon, authenticated;
revoke insert on public.church_testimonials from anon, authenticated;
grant insert (author_name,category,title,content,is_anonymous,consent_publication,status) on public.church_testimonials to anon, authenticated;
grant select on public.church_testimonials to authenticated;
grant update (status,reviewed_at,reviewed_by,published_at,updated_at) on public.church_testimonials to authenticated;
revoke insert on public.church_visitors from anon, authenticated;
grant insert (full_name,phone,email,visit_date,first_visit,preferred_contact,message,status) on public.church_visitors to anon, authenticated;
grant select on public.church_visitors to authenticated;
grant update (status,follow_up_notes,assigned_to,updated_at) on public.church_visitors to authenticated;
revoke insert on public.church_pastoral_requests from anon, authenticated;
grant insert (full_name,phone,email,request_type,preferred_contact,availability,message,confidential,status) on public.church_pastoral_requests to anon, authenticated;
grant select on public.church_pastoral_requests to authenticated;
grant update (status,internal_notes,assigned_to,updated_at) on public.church_pastoral_requests to authenticated;

drop policy if exists "testimonials approved public" on public.church_testimonials;
drop policy if exists "testimonials published for everyone" on public.church_testimonials;
drop policy if exists "testimonials moderation read" on public.church_testimonials;
create policy "testimonials published for everyone" on public.church_testimonials for select to anon
using (status='approved');
create policy "testimonials moderation read" on public.church_testimonials for select to authenticated
using (status='approved' or public.mc2g_has_role(array['admin','content_manager']));
drop policy if exists "testimonials submit" on public.church_testimonials;
create policy "testimonials submit" on public.church_testimonials for insert to anon, authenticated
with check (status='pending' and consent_publication=true and (is_anonymous or (author_name is not null and char_length(author_name) between 2 and 120)));
drop policy if exists "testimonials moderation" on public.church_testimonials;
create policy "testimonials moderation" on public.church_testimonials for update to authenticated
using (public.mc2g_has_role(array['admin','content_manager']))
with check (public.mc2g_has_role(array['admin','content_manager']));

drop policy if exists "visitors submit" on public.church_visitors;
create policy "visitors submit" on public.church_visitors for insert to anon, authenticated
with check (status='new' and char_length(full_name) between 2 and 120 and char_length(phone) between 6 and 40);
drop policy if exists "visitors admin read" on public.church_visitors;
create policy "visitors admin read" on public.church_visitors for select to authenticated
using (public.mc2g_has_role(array['admin']));
drop policy if exists "visitors admin update" on public.church_visitors;
create policy "visitors admin update" on public.church_visitors for update to authenticated
using (public.mc2g_has_role(array['admin']))
with check (public.mc2g_has_role(array['admin']));

drop policy if exists "pastoral submit" on public.church_pastoral_requests;
create policy "pastoral submit" on public.church_pastoral_requests for insert to anon, authenticated
with check (status='new' and confidential=true and char_length(full_name) between 2 and 120 and char_length(phone) between 6 and 40);
drop policy if exists "pastoral team read" on public.church_pastoral_requests;
create policy "pastoral team read" on public.church_pastoral_requests for select to authenticated
using (public.mc2g_has_role(array['admin','prayer_team']));
drop policy if exists "pastoral team update" on public.church_pastoral_requests;
create policy "pastoral team update" on public.church_pastoral_requests for update to authenticated
using (public.mc2g_has_role(array['admin','prayer_team']))
with check (public.mc2g_has_role(array['admin','prayer_team']));

notify pgrst, 'reload schema';
