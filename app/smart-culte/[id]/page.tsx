import Link from "next/link";
import {createClient} from "@/lib/supabase/server";
import SmartCulteProjection from "./projection";
export const dynamic="force-dynamic";

function ProjectionMessage({title,detail,technical}:{title:string;detail:string;technical?:string}){
 return <main style={{minHeight:"100vh",background:"#071326",color:"#fff",display:"grid",placeItems:"center",padding:24,textAlign:"center"}}>
  <section style={{maxWidth:760}}>
   <p style={{color:"#d9b85d",fontWeight:900,letterSpacing:3}}>MC2G · SMART CULTE</p>
   <h1 style={{fontSize:32,fontWeight:900,margin:"18px 0"}}>{title}</h1>
   <p style={{color:"#d1d9e8",lineHeight:1.7}}>{detail}</p>
   {technical&&<pre style={{marginTop:20,padding:16,background:"#111f35",border:"1px solid #43516a",borderRadius:10,color:"#ffd98a",textAlign:"left",whiteSpace:"pre-wrap",overflowWrap:"anywhere",fontSize:14}}>{technical}</pre>}
   <Link href="/administration/smart-culte" style={{display:"inline-block",marginTop:24,padding:"12px 20px",borderRadius:10,background:"#d9b85d",color:"#071326",fontWeight:900}}>Retour à la régie SMART CULTE</Link>
  </section>
 </main>;
}

export default async function SmartCulteScreen({params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 const db=await createClient();
 const {data:{user}}=await db.auth.getUser();
 const {data:service,error}=await db.from("mc2g_smart_culte_services")
  .select("id,title,service_date,starts_at,status,active_sequence_id,mc2g_smart_culte_sequences(id,position,sequence_type,title,body,media_url,duration_seconds,auto_advance)")
  .eq("id",id).maybeSingle();

 if(error) return <ProjectionMessage title="Erreur Supabase lors du chargement" detail="Le serveur a reçu une erreur précise de la base. Le diagnostic ci-dessous permettra de corriger la bonne autorisation ou colonne." technical={[`Code : ${error.code||"non fourni"}`,`Message : ${error.message||"non fourni"}`,error.details?`Détails : ${error.details}`:null,error.hint?`Piste Supabase : ${error.hint}`:null].filter(Boolean).join("\n")} />;
 if(!service) return <ProjectionMessage title="Culte introuvable ou non autorisé" detail="Supabase n’a retourné aucun culte pour cet identifiant. Vérifiez que l’identifiant correspond à un culte existant et que son statut est En direct, ou ouvrez la page avec une session administrateur." />;

 if(service.status!=="live"){
  if(!user) return <ProjectionMessage title="Connexion administrateur requise" detail="Ce culte n’est pas encore en direct. Connectez-vous avec le compte administrateur MC2G, puis rouvrez l’écran de projection." />;
  const {data:profile,error:profileError}=await db.from("profiles").select("role").eq("id",user.id).maybeSingle();
  if(profileError||profile?.role!=="admin") return <ProjectionMessage title="Accès administrateur requis" detail="La répétition avant le direct est réservée au compte administrateur principal. Lancez le direct depuis la régie ou reconnectez-vous avec le compte administrateur." />;
 }
 return <SmartCulteProjection service={service as any}/>;
}
