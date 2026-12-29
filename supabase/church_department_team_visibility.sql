-- MC2G — lecture contrôlée des équipes par les responsables
-- À exécuter après church_department_permissions.sql.
drop policy if exists "Membre consulter ses affectations" on public.church_department_assignments;
create policy "Membres consulter affectations autorisées"
on public.church_department_assignments for select to authenticated
using (
  user_id = (select auth.uid())
  or public.mc2g_has_role(array['admin'])
  or public.mc2g_department_assignment_role(department_id,array['leader','deputy','secretary'])
);
