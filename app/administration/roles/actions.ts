"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function saveModulePermissions(formData: FormData): Promise<{ ok: boolean; message: string }> {
  try {
    const userId = String(formData.get("user_id") || "");
    if (!userId) return { ok: false, message: "Membre introuvable. Actualisez la page." };

    const keys = ["members","appointments","general_census","youth_census","baptisms","departments","donations","prayers","testimonials","events","news","visuals","seminars","mc2g_tv","replays","live"];
    const permissions = keys.map(module_key => ({
      module_key,
      can_view: formData.get(module_key + "_view") === "on" || formData.get(module_key + "_manage") === "on",
      can_manage: formData.get(module_key + "_manage") === "on",
    })).filter(item => item.can_view || item.can_manage);

    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return { ok: false, message: "Session expirée. Reconnectez-vous." };

    const { data: profile, error: profileError } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
    if (profileError) return { ok: false, message: "Impossible de vérifier votre compte : " + profileError.message };
    if (profile?.role !== "admin") return { ok: false, message: "Seul l’administrateur général peut attribuer ces accès." };

    const { error } = await supabase.rpc("mc2g_set_module_permissions", {
      target_user_id: userId,
      permissions,
    });
    if (error) return { ok: false, message: "Enregistrement Supabase impossible : " + error.message };

    revalidatePath("/administration/roles");
    revalidatePath("/administration");
    return { ok: true, message: "Autorisations enregistrées avec succès." };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Une erreur inattendue a empêché l’enregistrement." };
  }
}
