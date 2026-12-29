import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminNavigation from "@/components/AdminNavigation";
import BaptismManager from "./BaptismManager";
import { getMc2gAdminContext } from "@/lib/mc2g-admin-permissions";
export const dynamic="force-dynamic";
export const metadata={title:"Gestion des baptêmes | MC2G"};
export default async function AdminBaptismsPage(){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/connexion");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();if(profile?.role!=="admin")redirect("/mon-espace");
 const [{data:members,error:me},{data:cards,error:ce}]=await Promise.all([
  supabase.from("profiles").select("id,full_name,phone").order("full_name",{ascending:true}),
  supabase.from("membership_cards").select("id,user_id,card_number,status,baptism_status,baptized_at")
 ]);
 if(me||ce)return <><AdminNavigation role="admin" current="/administration/baptemes"/><main style={{padding:24}}><h1>Gestion des baptêmes</h1><p role="alert">Chargement impossible. Appliquez la migration 20261204_member_baptism_status.sql dans Supabase puis rechargez cette page.</p></main></>;
 const byId=new Map((members||[]).map(m=>[m.id,m]));
 return <><AdminNavigation role="admin" current="/administration/baptemes"/><BaptismManager initialRows={(cards||[]).map(c=>({...c,member:byId.get(c.user_id)||null}))}/></>;
}
