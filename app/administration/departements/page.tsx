import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminNavigation from "@/components/AdminNavigation";
import DepartmentsManager from "./DepartmentsManager";

import { getMc2gAdminContext } from "@/lib/mc2g-admin-permissions";
export const metadata = { title: "Gestion des départements | MC2G" };
export const dynamic = "force-dynamic";

export default async function AdminDepartmentsPage() {
  const { supabase, profile, isAdmin, canManage, permissions } = await getMc2gAdminContext("departments");

  const { data, error } = await supabase.from("church_departments")
    .select("id,name,description,mission,icon,color,sort_order,is_active,created_at")
    .order("sort_order", { ascending: true });
  if (error) throw new Error("Impossible de charger les départements. Vérifiez que supabase/church_departments.sql a été exécuté.");

  return <><AdminNavigation role={profile.role} current="/administration/departements" /><DepartmentsManager initialItems={data || []} /></>;
}
