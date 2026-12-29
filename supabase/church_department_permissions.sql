-- MC2G — délégation sécurisée des droits aux équipes départementales
-- Prérequis : migrations départements, affectations, activités, présences/rapports et mc2g_roles.sql.

create or replace function public.mc2g_department_assignment_role(p_department_id uuid, p_allowed_functions text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.church_department_assignments a
    where a.department_id = p_department_id
      and a.user_id = (select auth.uid())
      and a.status = 'active'
      and a.function = any(p_allowed_functions)
  );
$$;

revoke all on function public.mc2g_department_assignment_role(uuid,text[]) from public;
grant execute on function public.mc2g_department_assignment_role(uuid,text[]) to authenticated;

-- Activités : tous les membres affectés consultent les activités internes.
-- Seuls responsable et adjoint créent/modifient les activités.
drop policy if exists "Membres affectés consulter activités du département" on public.church_department_activities;
create policy "Membres affectés consulter activités du département"
on public.church_department_activities for select to authenticated
using (
  public.mc2g_has_role(array['admin'])
  or public.mc2g_department_assignment_role(department_id,array['leader','deputy','secretary','member'])
);
drop policy if exists "Responsables gérer activités départementales" on public.church_department_activities;
create policy "Responsables gérer activités départementales"
on public.church_department_activities for all to authenticated
using (
  public.mc2g_has_role(array['admin'])
  or public.mc2g_department_assignment_role(department_id,array['leader','deputy'])
)
with check (
  public.mc2g_has_role(array['admin'])
  or public.mc2g_department_assignment_role(department_id,array['leader','deputy'])
);

-- Présences : membres affectés peuvent lire la feuille de leur département.
-- Responsable, adjoint et secrétaire peuvent enregistrer les présences.
drop policy if exists "Admin gérer présences départementales" on public.church_department_attendance;
create policy "Équipes départementales consulter présences" on public.church_department_attendance
for select to authenticated
using (
  public.mc2g_has_role(array['admin'])
  or exists (
    select 1 from public.church_department_activities a
    where a.id = church_department_attendance.activity_id
      and public.mc2g_department_assignment_role(a.department_id,array['leader','deputy','secretary','member'])
  )
);
create policy "Responsables saisir présences" on public.church_department_attendance
for insert to authenticated
with check (
  recorded_by = (select auth.uid())
  and exists (
    select 1 from public.church_department_activities a
    where a.id = church_department_attendance.activity_id
      and (public.mc2g_has_role(array['admin']) or public.mc2g_department_assignment_role(a.department_id,array['leader','deputy','secretary']))
  )
);
create policy "Responsables modifier présences" on public.church_department_attendance
for update to authenticated
using (
  public.mc2g_has_role(array['admin'])
  or exists (
    select 1 from public.church_department_activities a
    where a.id = church_department_attendance.activity_id
      and public.mc2g_department_assignment_role(a.department_id,array['leader','deputy','secretary'])
  )
)
with check (
  public.mc2g_has_role(array['admin'])
  or exists (
    select 1 from public.church_department_activities a
    where a.id = church_department_attendance.activity_id
      and public.mc2g_department_assignment_role(a.department_id,array['leader','deputy','secretary'])
  )
);
create policy "Admin supprimer présences" on public.church_department_attendance
for delete to authenticated using (public.mc2g_has_role(array['admin']));

-- Rapports : équipes affectées consultent leurs rapports.
-- Responsable, adjoint et secrétaire soumettent. L'approbation reste administrative.
drop policy if exists "Admin gérer rapports départementaux" on public.church_department_reports;
create policy "Équipes consulter rapports" on public.church_department_reports
for select to authenticated
using (
  public.mc2g_has_role(array['admin'])
  or exists (
    select 1 from public.church_department_activities a
    where a.id = church_department_reports.activity_id
      and public.mc2g_department_assignment_role(a.department_id,array['leader','deputy','secretary','member'])
  )
);
create policy "Équipes soumettre rapports" on public.church_department_reports
for insert to authenticated
with check (
  created_by = (select auth.uid())
  and exists (
    select 1 from public.church_department_activities a
    where a.id = church_department_reports.activity_id
      and (public.mc2g_has_role(array['admin']) or public.mc2g_department_assignment_role(a.department_id,array['leader','deputy','secretary']))
  )
);
create policy "Équipes modifier rapports non approuvés" on public.church_department_reports
for update to authenticated
using (
  public.mc2g_has_role(array['admin'])
  or (
    status in ('draft','returned','submitted')
    and exists (
      select 1 from public.church_department_activities a
      where a.id = church_department_reports.activity_id
        and public.mc2g_department_assignment_role(a.department_id,array['leader','deputy','secretary'])
    )
  )
)
with check (
  public.mc2g_has_role(array['admin'])
  or (
    status in ('draft','returned','submitted')
    and exists (
      select 1 from public.church_department_activities a
      where a.id = church_department_reports.activity_id
        and public.mc2g_department_assignment_role(a.department_id,array['leader','deputy','secretary'])
    )
  )
);
create policy "Admin supprimer rapports" on public.church_department_reports
for delete to authenticated using (public.mc2g_has_role(array['admin']));
