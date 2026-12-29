-- MC2G — activités des départements
-- Prérequis : church_departments.sql, church_department_assignments.sql, mc2g_roles.sql.

create table if not exists public.church_department_activities (
  id uuid primary key default gen_random_uuid(),
  department_id uuid not null references public.church_departments(id) on delete restrict,
  title text not null,
  description text not null default '',
  starts_at timestamptz not null,
  ends_at timestamptz,
  location text not null default '',
  status text not null default 'draft'
    check (status in ('draft','submitted','approved','published','completed','cancelled')),
  visibility text not null default 'department'
    check (visibility in ('department','assembly','public')),
  created_by uuid references public.profiles(id) on delete set null,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint department_activity_title_length check (char_length(trim(title)) between 3 and 180),
  constraint department_activity_description_length check (char_length(description) <= 8000),
  constraint department_activity_location_length check (char_length(location) <= 250),
  constraint department_activity_dates check (ends_at is null or ends_at >= starts_at)
);

create index if not exists church_department_activities_department_date_idx
  on public.church_department_activities(department_id,starts_at);
create index if not exists church_department_activities_status_date_idx
  on public.church_department_activities(status,starts_at);

alter table public.church_department_activities enable row level security;
revoke all on public.church_department_activities from anon, authenticated;
grant select on public.church_department_activities to anon, authenticated;
grant insert, update, delete on public.church_department_activities to authenticated;

drop policy if exists "Activités publiées visibles publiquement" on public.church_department_activities;
create policy "Activités publiées visibles publiquement"
on public.church_department_activities for select to anon, authenticated
using (status = 'published' and visibility = 'public');

drop policy if exists "Admin gérer toutes les activités départementales" on public.church_department_activities;
create policy "Admin gérer toutes les activités départementales"
on public.church_department_activities for all to authenticated
using (public.mc2g_has_role(array['admin']))
with check (public.mc2g_has_role(array['admin']));

drop policy if exists "Membres affectés consulter activités du département" on public.church_department_activities;
create policy "Membres affectés consulter activités du département"
on public.church_department_activities for select to authenticated
using (
  exists (
    select 1 from public.church_department_assignments a
    where a.department_id = church_department_activities.department_id
      and a.user_id = (select auth.uid())
      and a.status = 'active'
  )
);

-- À ce stade, seuls les administrateurs peuvent créer, modifier, valider et publier.
-- La délégation aux responsables sera activée après définition et test des permissions.
