-- MC2G: ensure homepage media remains publicly readable after logout.
-- Public read policies are intentionally independent from authentication/role helpers.
-- Management policies remain restricted to authorized staff.

alter table public.homepage_visuals enable row level security;
grant select on public.homepage_visuals to anon, authenticated;
drop policy if exists "visuels actifs visibles" on public.homepage_visuals;
drop policy if exists "public read active homepage visuals" on public.homepage_visuals;
create policy "public read active homepage visuals"
on public.homepage_visuals for select to anon, authenticated
using (is_active = true);

drop policy if exists "admin gérer visuels" on public.homepage_visuals;
drop policy if exists "admins manage homepage visuals" on public.homepage_visuals;
create policy "admins manage homepage visuals"
on public.homepage_visuals for all to authenticated
using (public.mc2g_has_role(array['admin']))
with check (public.mc2g_has_role(array['admin']));

alter table public.church_live_stream enable row level security;
grant select on public.church_live_stream to anon, authenticated;
drop policy if exists "Public can view enabled MC2G stream" on public.church_live_stream;
drop policy if exists "public read active MC2G stream" on public.church_live_stream;
create policy "public read active MC2G stream"
on public.church_live_stream for select to anon, authenticated
using (enabled = true or scheduled_at is not null);

drop policy if exists "MC2G managers manage stream" on public.church_live_stream;
drop policy if exists "MC2G managers manage stream" on public.church_live_stream;
drop policy if exists "admins manage MC2G stream" on public.church_live_stream;
create policy "admins manage MC2G stream"
on public.church_live_stream for all to authenticated
using (public.mc2g_has_role(array['admin','content_manager']))
with check (public.mc2g_has_role(array['admin','content_manager']));

alter table public.church_broadcasts enable row level security;
grant select on public.church_broadcasts to anon, authenticated;
drop policy if exists "Public and managers read MC2G broadcasts" on public.church_broadcasts;
drop policy if exists "public read published MC2G broadcasts" on public.church_broadcasts;
create policy "public read published MC2G broadcasts"
on public.church_broadcasts for select to anon, authenticated
using (published = true);

drop policy if exists "MC2G managers manage broadcasts" on public.church_broadcasts;
drop policy if exists "admins manage MC2G broadcasts" on public.church_broadcasts;
create policy "admins manage MC2G broadcasts"
on public.church_broadcasts for all to authenticated
using (public.mc2g_has_role(array['admin','content_manager']))
with check (public.mc2g_has_role(array['admin','content_manager']));

-- The homepage uses public storage URLs; keep the bucket readable for everyone.
update storage.buckets set public = true where id = 'homepage-visuals';
drop policy if exists "visuels publics lecture" on storage.objects;
create policy "public read homepage visual files"
on storage.objects for select to anon, authenticated
using (bucket_id = 'homepage-visuals');
