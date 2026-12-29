import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminNavigation from "@/components/AdminNavigation";
import DepartmentActivitiesManager from "../ActivitiesManager";

import { getMc2gAdminContext } from "@/lib/mc2g-admin-permissions";
export const metadata = { title: "Activités des départements | MC2G" };
export const dynamic = "force-dynamic";

export default async function DepartmentActivitiesPage() {
  const { supabase, profile, isAdmin, canManage, permissions } = await getMc2gAdminContext("departments");

  const [{ data: departments, error: departmentsError }, { data: activities, error: activitiesError }] = await Promise.all([
    supabase.from("church_departments").select("id,name").eq("is_active", true).order("sort_order", { ascending: true }),
    supabase.from("church_department_activities").select("id,department_id,title,description,starts_at,ends_at,location,status,visibility,created_at").order("starts_at", { ascending: true }),
  ]);
  if (departmentsError || activitiesError) throw new Error("Impossible de charger les activités. Vérifiez les migrations des départements et activités.");
  return <><AdminNavigation role="admin" current="/administration/departements" /><DepartmentActivitiesManager departments={departments || []} initialItems={activities || []} /></>;
}
