import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import AdminNavigation from "@/components/AdminNavigation";
import PrayerManager from "./PrayerManager";

import { getMc2gAdminContext } from "@/lib/mc2g-admin-permissions";
export const metadata={title:"Demandes de prière | MC2G"};
export const dynamic="force-dynamic";

export default async function AdminPrayerPage(){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)redirect("/connexion");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();
 if(!profile||!["admin","prayer_team"].includes(profile.role))redirect("/mon-espace");
 const {data,error}=await supabase.from("prayer_requests").select("id,requester_id,requester_name,requester_email,subject,message,confidential,status,created_at").order("created_at",{ascending:false}).limit(250);
 if(error)throw new Error("Impossible de charger les demandes. Vérifiez la migration mc2g_roles.sql et les politiques RLS.");
 return <><AdminNavigation role={profile.role} current="/administration/prieres" /><PrayerManager initialRequests={data||[]}/></>;
}
