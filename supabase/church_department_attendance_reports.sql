-- MC2G — présences et comptes rendus des activités départementales
-- Prérequis : church_department_activities.sql, church_department_assignments.sql, mc2g_roles.sql.

create table if not exists public.church_department_attendance (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references public.church_department_activities(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete restrict,
  status text not null check (status in ('present','absent','late','excused')),
  note text not null default '',
  recorded_by uuid references public.profiles(id) on delete set null,
  recorded_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint department_attendance_unique unique(activity_id,user_id),
  constraint department_attendance_note_length check (char_length(note) <= 500)
);

create index if not exists church_department_attendance_activity_idx
  on public.church_department_attendance(activity_id,status);

create table if not exists public.church_department_reports (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null unique references public.church_department_activities(id) on delete cascade,
  summary text not null,
  outcomes text not null default '',
  follow_ups text not null default '',
  participant_count integer not null default 0 check (participant_count >= 0),
  needs text not null default '',
  status text not null default 'draft' check (status in ('draft','submitted','approved','returned')),
  created_by uuid references public.profiles(id) on delete set null,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint department_report_summary_length check (char_length(summary) between 5 and 8000),
  constraint department_report_text_length check (char_length(outcomes) <= 8000 and char_length(follow_ups) <= 8000 and char_length(needs) <= 4000)
);

create index if not exists church_department_reports_status_idx
  on public.church_department_reports(status,created_at desc);

alter table public.church_department_attendance enable row level security;
alter table public.church_department_reports enable row level security;
revoke all on public.church_department_attendance from anon,authenticated;
revoke all on public.church_department_reports from anon,authenticated;
grant select,insert,update,delete on public.church_department_attendance to authenticated;
grant select,insert,update,delete on public.church_department_reports to authenticated;

drop policy if exists "Admin gérer présences départementales" on public.church_department_attendance;
create policy "Admin gérer présences départementales" on public.church_department_attendance
for all to authenticated using (public.mc2g_has_role(array['admin']))
with check (public.mc2g_has_role(array['admin']));

drop policy if exists "Admin gérer rapports départementaux" on public.church_department_reports;
create policy "Admin gérer rapports départementaux" on public.church_department_reports
for all to authenticated using (public.mc2g_has_role(array['admin']))
with check (public.mc2g_has_role(array['admin']));

-- Le responsable départemental n'a pas encore de droits d'écriture automatiques.
-- Ils seront délégués explicitement après tests des affectations et de l'identité.
