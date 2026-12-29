import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminNavigation from "@/components/AdminNavigation";
import VisualsManager from "./VisualsManager";

import { getMc2gAdminContext } from "@/lib/mc2g-admin-permissions";
export const metadata = { title: "Gestion des visuels | MC2G" };
export const dynamic = "force-dynamic";

export default async function AdminVisualsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (!profile || !["admin", "content_manager"].includes(profile.role)) redirect("/mon-espace");
  const { data, error } = await supabase.from("homepage_visuals").select("*").order("sort_order").order("created_at", { ascending: false });
  if (error) throw new Error("Impossible de charger les visuels. Vérifiez que la migration Supabase homepage_visuals.sql a été exécutée.");
  return <><AdminNavigation role={profile.role} current="/administration/visuels" /><VisualsManager initialVisuals={data || []} /></>;
}
