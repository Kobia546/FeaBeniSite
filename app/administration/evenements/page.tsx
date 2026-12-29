import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminNavigation from "@/components/AdminNavigation";
import EventsManager from "./EventsManager";

import { getMc2gAdminContext } from "@/lib/mc2g-admin-permissions";
export const metadata = { title: "Gestion des événements | MC2G" };
export const dynamic = "force-dynamic";

export default async function AdminEventsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || !["admin", "content_manager"].includes(profile.role)) {
    redirect("/mon-espace");
  }

  const { data, error } = await supabase
    .from("church_events")
    .select("id,title,category,description,starts_at,ends_at,location,image_url,published,created_at")
    .order("starts_at", { ascending: true });

  if (error) {
    console.error("[MC2G_ADMIN_EVENTS_QUERY]", { code: error.code, message: error.message, details: error.details, hint: error.hint });
    throw new Error("Impossible de charger les événements. Consultez les journaux serveur MC2G.");
  }

  return <><AdminNavigation role={profile.role} current="/administration/evenements" /><EventsManager initialEvents={data || []} /></>;
}
