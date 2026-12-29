import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import AdminNavigation from "@/components/AdminNavigation";
import SmartCulteManager from "./SmartCulteManager";
export const dynamic="force-dynamic";
export const metadata={title:"MC2G SMART CULTE | Administration"};
export default async function SmartCultePage(){
 const db=await createClient();const {data:{user}}=await db.auth.getUser();if(!user)redirect("/connexion");
 const {data:profile}=await db.from("profiles").select("role").eq("id",user.id).maybeSingle();if(profile?.role!=="admin")redirect("/mon-espace");
 const {data}=await db.from("mc2g_smart_culte_services").select("id,title,service_date,starts_at,status,mc2g_smart_culte_sequences(id,service_id,position,sequence_type,title,body,media_url,duration_seconds,auto_advance)").order("service_date",{ascending:false});
 return <><AdminNavigation role="admin" current="/administration/smart-culte"/><main className="wrap" style={{maxWidth:1180,margin:"0 auto",padding:"30px 20px 60px"}}><a href="/administration" style={{fontWeight:800}}>← Tableau de bord</a><p className="mc-eyebrow" style={{marginTop:22}}>RÉGIE INTELLIGENTE MC2G</p><h1 style={{fontSize:34,fontWeight:900,color:"#08245c"}}>MC2G SMART CULTE</h1><p className="muted">Préparez le déroulement du culte, organisez les séquences et lancez la projection depuis un seul espace.</p><SmartCulteManager initial={(data||[]) as any}/></main></>;
}
