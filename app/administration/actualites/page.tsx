import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminNavigation from "@/components/AdminNavigation";
import NewsManager from "./NewsManager";
import { getMc2gAdminContext } from "@/lib/mc2g-admin-permissions";
export const metadata={title:"Gestion des actualités | MC2G"};
export const dynamic="force-dynamic";
export default async function AdminNewsPage(){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/connexion");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();
 if(!profile||!["admin","content_manager"].includes(profile.role))redirect("/mon-espace");
 const {data,error}=await supabase.from("church_news").select("id,title,excerpt,content,category,image_url,published,published_at,created_at").order("created_at",{ascending:false});
 if(error){console.error("[MC2G_ADMIN_NEWS_QUERY]",{code:error.code,message:error.message,details:error.details,hint:error.hint});throw new Error("Impossible de charger les actualités. Consultez les journaux serveur MC2G.");}
 return <><AdminNavigation role={profile.role} current="/administration/actualites"/><NewsManager initialItems={data||[]}/></>;
}