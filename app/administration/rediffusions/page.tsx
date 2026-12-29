import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminNavigation from "@/components/AdminNavigation";
import ReplaysManager from "./ReplaysManager";
import { getMc2gAdminContext } from "@/lib/mc2g-admin-permissions";
export const metadata={title:"Rediffusions | MC2G"};
export const dynamic="force-dynamic";
export default async function AdminReplaysPage(){const { supabase, profile, isAdmin, canManage, permissions } = await getMc2gAdminContext("replays");const {data,error}=await supabase.from("church_replays").select("*").order("created_at",{ascending:false});if(error)throw new Error("Impossible de charger les rediffusions. Vérifiez la migration church_replays.sql.");return <><AdminNavigation role={profile.role} current="/administration/rediffusions"/><main className="wrap" style={{maxWidth:1000,margin:"0 auto",padding:"30px 20px"}}><a href="/administration" style={{fontWeight:700}}>← Tableau de bord</a><p className="mc-eyebrow" style={{marginTop:22}}>VIDÉOTHÈQUE MC2G</p><h1 style={{fontSize:32,fontWeight:900,color:"#08245c"}}>Gestion des rediffusions</h1><p className="muted">Ajoutez les prédications et cultes enregistrés, puis choisissez ceux qui sont visibles sur le site.</p><ReplaysManager initial={data||[]}/></main></>;}
