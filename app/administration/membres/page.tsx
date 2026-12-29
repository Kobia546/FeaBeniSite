import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminNavigation from "@/components/AdminNavigation";
import MembersManager from "./MembersManager";

import { getMc2gAdminContext } from "@/lib/mc2g-admin-permissions";
export const metadata = { title: "Membres et cartes | MC2G" };
export const dynamic = "force-dynamic";

export default async function AdminMembersPage() {
  const { supabase, user, profile, isAdmin, canManage, permissions } = await getMc2gAdminContext("members");
  const [{data:members,error:membersError},{data:cards,error:cardsError}]=await Promise.all([
    supabase.from("profiles").select("id,full_name,phone,role,created_at,gender,nationality,profession,address,photo_url,department").order("created_at",{ascending:false}),
    supabase.from("membership_cards").select("id,user_id,card_number,status,issued_at,renewed_at,replaced_at,baptism_status,baptized_at"),
  ]);
  if(membersError||cardsError) throw new Error("Impossible de charger les membres. Vérifiez les migrations membership_cards.sql et mc2g_roles.sql.");
  const cardByUser=new Map((cards||[]).map(card=>[card.user_id,card]));
  const initialRows=(members||[]).map(member=>({member,card:cardByUser.get(member.id)||null}));
  return <><AdminNavigation role={profile.role} current="/administration/membres" permissions={permissions} /><MembersManager initialRows={initialRows}/></>;
}
