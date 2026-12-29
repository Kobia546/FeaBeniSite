import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import AdminNavigation from "@/components/AdminNavigation";
import { getMc2gAdminContext } from "@/lib/mc2g-admin-permissions";
export const dynamic="force-dynamic";
export const metadata={title:"Modération des témoignages | MC2G"};
async function review(formData:FormData){
 "use server";
 const id=String(formData.get("id")||""),status=String(formData.get("status")||"");
 if(!id||!["approved","rejected","pending"].includes(status))redirect("/administration/temoignages");
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/connexion");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();if(!profile||!["admin","content_manager"].includes(profile.role))redirect("/mon-espace");
 await supabase.from("church_testimonials").update({status,reviewed_at:new Date().toISOString(),reviewed_by:user.id,published_at:status==="approved"?new Date().toISOString():null}).eq("id",id);
 redirect("/administration/temoignages");
}
export default async function TestimonialsAdmin(){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/connexion");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();if(!profile||!["admin","content_manager"].includes(profile.role))redirect("/mon-espace");
 const {data,error}=await supabase.from("church_testimonials").select("id,author_name,title,content,category,is_anonymous,status,created_at").order("created_at",{ascending:false}).limit(300);
 return <><AdminNavigation role={profile.role} current="/administration/temoignages"/><main style={{maxWidth:1100,margin:"0 auto",padding:"28px 20px 60px"}}><a href="/administration" style={{color:"#2459b5"}}>← Tableau de bord</a><p className="mc-eyebrow" style={{marginTop:22}}>COMMUNAUTÉ · MODÉRATION</p><h1 style={{fontSize:32,fontWeight:950,color:"#08245c"}}>Témoignages</h1><p className="muted">Les récits restent privés tant qu’ils ne sont pas approuvés. Vérifiez le contenu et le consentement avant toute publication.</p>{error?<p role="alert" className="panel" style={{padding:18}}>La table des témoignages n’est pas disponible. Appliquez la migration MC2G puis rechargez.</p>:!data?.length?<p className="panel" style={{padding:18}}>Aucun témoignage reçu pour le moment.</p>:<div style={{display:"grid",gap:14,marginTop:20}}>{data.map(t=><article className="panel" key={t.id} style={{padding:20,borderRadius:16}}><div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}><div><span style={{fontSize:11,fontWeight:850,color:"#98700b"}}>{t.category} · {t.status==="pending"?"En attente":t.status==="approved"?"Publié":"Refusé"}</span><h2 style={{fontSize:20,fontWeight:900,color:"#102b5c",margin:"6px 0"}}>{t.title}</h2><p className="muted" style={{margin:0}}>{t.is_anonymous?"Anonyme":t.author_name} · {new Intl.DateTimeFormat("fr-FR",{dateStyle:"medium",timeZone:"Africa/Abidjan"}).format(new Date(t.created_at))}</p></div></div><p style={{whiteSpace:"pre-wrap",lineHeight:1.7,color:"#40516b"}}>{t.content}</p><div style={{display:"flex",gap:8,flexWrap:"wrap"}}>{["approved","rejected","pending"].map(s=><form action={review} key={s}><input type="hidden" name="id" value={t.id}/><input type="hidden" name="status" value={s}/><button type="submit" style={{padding:"9px 13px",borderRadius:9,border:"1px solid #d8e0ec",background:s==="approved"?"#e8f6ed":s==="rejected"?"#fff0f0":"#f3f5f8",color:s==="approved"?"#17633d":s==="rejected"?"#9b2c2c":"#40516b",fontWeight:850,cursor:"pointer"}}>{s==="approved"?"Approuver et publier":s==="rejected"?"Refuser":"Remettre en attente"}</button></form>)}</div></article>)}</div>}</main></>;
}
