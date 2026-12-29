import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminNavigation from "@/components/AdminNavigation";
import RolesManager from "./RolesManager";

export const metadata = { title: "Rôles et autorisations | MC2G" };
export const dynamic = "force-dynamic";

export default async function StaffRolesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "admin") redirect("/mon-espace");

  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, phone, role, created_at")
    .order("created_at", { ascending: false });

  if (error) throw new Error("Impossible de charger les profils. Vérifiez les migrations de rôles MC2G.");
  const { data: grants, error: grantsError } = await supabase
    .from("mc2g_module_permissions")
    .select("user_id,module_key,can_view,can_manage");
  if (grantsError) throw new Error("Appliquez la migration mc2g_module_permissions.sql dans Supabase avant de gérer les autorisations.");
  const permissionsByUser: Record<string, Record<string, { can_view: boolean; can_manage: boolean }>> = {};
  for (const grant of grants || []) {
    permissionsByUser[grant.user_id] ||= {};
    permissionsByUser[grant.user_id][grant.module_key] = { can_view: grant.can_view, can_manage: grant.can_manage };
  }
  return <><AdminNavigation role="admin" current="/administration/roles" /><RolesManager members={data || []} currentUserId={user.id} permissionsByUser={permissionsByUser} /></>;
}
