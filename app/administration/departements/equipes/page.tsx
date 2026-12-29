import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminNavigation from "@/components/AdminNavigation";
import DepartmentAssignmentsManager from "../AssignmentsManager";

import { getMc2gAdminContext } from "@/lib/mc2g-admin-permissions";
export const metadata = { title: "Équipes et affectations | MC2G" };
export const dynamic = "force-dynamic";

export default async function DepartmentAssignmentsPage() {
  const { supabase, profile, isAdmin, canManage, permissions } = await getMc2gAdminContext("departments");

  const [{ data: departments, error: departmentsError }, { data: members, error: membersError }, { data: assignments, error: assignmentsError }] = await Promise.all([
    supabase.from("church_departments").select("id,name").order("sort_order", { ascending: true }),
    supabase.from("profiles").select("id,full_name,phone").order("full_name", { ascending: true }),
    supabase.from("church_department_assignments").select("id,department_id,user_id,function,status,started_at,ended_at").order("created_at", { ascending: false }),
  ]);
  if (departmentsError || membersError || assignmentsError) throw new Error("Impossible de charger les équipes. Vérifiez les migrations church_departments.sql, church_department_assignments.sql et les autorisations.");
  const deptMap = new Map((departments || []).map(item => [item.id, item]));
  const memberMap = new Map((members || []).map(item => [item.id, item]));
  const initialRows = (assignments || []).map(item => ({ ...item, department: deptMap.get(item.department_id) || null, member: memberMap.get(item.user_id) || null }));
  return <><AdminNavigation role="admin" current="/administration/departements" /><DepartmentAssignmentsManager departments={departments || []} members={members || []} initialRows={initialRows} /></>;
}
