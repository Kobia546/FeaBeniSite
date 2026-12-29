-- MC2G — affectations des membres aux départements
-- Prérequis : church_departments.sql, membership_cards.sql et mc2g_roles.sql.

create table if not exists public.church_department_assignments (
  id uuid primary key default gen_random_uuid(),
  department_id uuid not null references public.church_departments(id) on delete restrict,
  user_id uuid not null references public.profiles(id) on delete restrict,
  function text not null default 'member'
    check (function in ('leader','deputy','secretary','member')),
  status text not null default 'active'
    check (status in ('pending','active','suspended','ended')),
  started_at date not null default current_date,
  ended_at date,
  notes text not null default '',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint department_assignment_dates check (ended_at is null or ended_at >= started_at),
  constraint department_assignment_notes_length check (char_length(notes) <= 1000)
);

create index if not exists church_department_assignments_department_idx
  on public.church_department_assignments(department_id, status);
create index if not exists church_department_assignments_user_idx
  on public.church_department_assignments(user_id, status);

create unique index if not exists church_department_one_active_function_per_member
  on public.church_department_assignments(department_id,user_id)
  where status in ('pending','active','suspended');

alter table public.church_department_assignments enable row level security;
revoke all on public.church_department_assignments from anon, authenticated;
grant select on public.church_department_assignments to authenticated;
grant insert, update, delete on public.church_department_assignments to authenticated;

drop policy if exists "Membre consulter ses affectations" on public.church_department_assignments;
create policy "Membre consulter ses affectations"
on public.church_department_assignments for select to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "Admin gérer les affectations" on public.church_department_assignments;
create policy "Admin gérer les affectations"
on public.church_department_assignments for all to authenticated
using (public.mc2g_has_role(array['admin']))
with check (public.mc2g_has_role(array['admin']));

-- Les responsables ne reçoivent pas automatiquement de droits de gestion :
-- leurs permissions seront ajoutées après validation du circuit de délégation.
