import { createClient } from "@/lib/supabase/server";
import AdminNavigation from "@/components/AdminNavigation";
import TvProgramUploader from "./TvProgramUploader";
import TvPublicationCalendar from "./TvPublicationCalendar";
import { redirect } from "next/navigation";

import { getMc2gAdminContext } from "@/lib/mc2g-admin-permissions";
export const metadata={title:"MC2G TV | Administration"};
export const dynamic="force-dynamic";

async function toggleProgram(formData:FormData){
  "use server";
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/connexion");
  const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();
  if(profile?.role!=="admin") redirect("/mon-espace");
  const id=String(formData.get("id")||"");
  const active=String(formData.get("active"))==="true";
  await supabase.from("church_tv_programs").update({is_active:active,updated_at:new Date().toISOString()}).eq("id",id);
  redirect("/administration/television");
}
export default async function AdminTvPage({searchParams}:{searchParams:Promise<{erreur?:string;ajoute?:string}>}){
 const params=await searchParams;
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/connexion");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();
 if(profile?.role!=="admin") redirect("/mon-espace");
 const {data:programs,error}=await supabase.from("church_tv_programs").select("id,title,show_name,category,source_type,youtube_video_id,is_active,sort_order,episode_title,episode_number,scheduled_at,description,media_url").order("scheduled_at",{ascending:true,nullsFirst:false}).order("sort_order",{ascending:true});
 return <><AdminNavigation role="admin" current="/administration/television"/><main className="wrap" style={{maxWidth:1000,margin:"0 auto",padding:"30px 20px 60px"}}><a href="/administration" style={{fontWeight:700}}>← Tableau de bord</a><p className="mc-eyebrow" style={{marginTop:22}}>MC2G TV · RÉGIE</p><h1 style={{fontSize:32,fontWeight:900,color:"#08245c"}}>Gestion de la chaîne TV</h1><p className="muted">Importez directement vos fichiers vidéo ou ajoutez des vidéos YouTube à la file de diffusion continue. L’ordre de lecture suit la position de chaque programme.</p>
 {params.ajoute&&<p role="status" style={{padding:12,background:"#e9f8ef",color:"#176b3a",borderRadius:10}}>Programme ajouté à la grille MC2G TV.</p>}
 {params.erreur&&<p role="alert" style={{padding:12,background:"#fff0ef",color:"#a32920",borderRadius:10}}>Impossible d’ajouter le programme. Vérifiez le titre, la vidéo et le format du fichier.</p>}
 <TvProgramUploader/>
 <TvPublicationCalendar programs={(programs||[]) as any}/>
 <section style={{marginTop:24}}><h2 style={{fontSize:22,fontWeight:900,color:"#10234e"}}>File de diffusion ({programs?.length||0})</h2>{error?<p className="muted">La table MC2G TV n’est pas encore disponible. Exécutez la migration SQL fournie dans le dépôt.</p>:programs?.length?<div style={{display:"grid",gap:10,marginTop:12}}>{programs.map((p:any,i:number)=><article key={p.id} className="panel" style={{padding:15,display:"flex",gap:14,alignItems:"center",flexWrap:"wrap"}}><b style={{color:"#b17a08",fontSize:20,minWidth:28}}>{i+1}</b><div style={{flex:1,minWidth:180}}><strong>{p.title}</strong><p className="muted" style={{fontSize:12,margin:"4px 0"}}>{p.category} · {p.source_type==="upload"?"Fichier vidéo importé":p.youtube_video_id}</p></div><span style={{fontSize:11,fontWeight:800,color:p.is_active?"#16834a":"#8b94a5"}}>{p.is_active?"ACTIF":"MASQUÉ"}</span><form action={toggleProgram}><input type="hidden" name="id" value={p.id}/><input type="hidden" name="active" value={String(!p.is_active)}/><button type="submit" style={{...button,background:p.is_active?"#64748b":"#16834a"}}>{p.is_active?"Désactiver":"Activer"}</button></form></article>)}</div>:<p className="muted" style={{marginTop:12}}>Aucune vidéo ajoutée. Ajoutez les premières émissions pour créer la file de diffusion.</p>}</section><p style={{marginTop:22}}><a href="/tv" style={{fontWeight:800,color:"#145ab5"}}>Ouvrir la chaîne publique MC2G TV →</a></p></main></>;
}
const field:React.CSSProperties={width:"100%",padding:12,border:"1px solid #d8e0ec",borderRadius:9,color:"#172b4d",background:"#fff",font:"inherit"};
const button:React.CSSProperties={background:"#0b3475",color:"#fff",padding:"12px 18px",border:0,borderRadius:10,fontWeight:900,cursor:"pointer"};
