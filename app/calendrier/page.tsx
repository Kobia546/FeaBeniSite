import {createClient} from "@/lib/supabase/server";
import EventCalendarList from "./EventCalendarList";
export const metadata={title:"Info MC2G | Événements à venir"};
export const dynamic="force-dynamic";
export default async function CalendrierPage(){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 const {data:events,error}=await supabase.from("church_events").select("id,title,category,description,starts_at,ends_at,location,image_url").eq("published",true).gte("starts_at",new Date(Date.now()-24*60*60*1000).toISOString()).order("starts_at",{ascending:true}).limit(100);
 const ids=(events||[]).map(event=>event.id);
 const {data:registrations}=user&&ids.length?await supabase.from("event_registrations").select("event_id").eq("user_id",user.id).in("event_id",ids):{data:[] as {event_id:string}[]};
 return <main className="wrap" style={{maxWidth:1100,margin:"0 auto",padding:"42px 20px"}}>
  <p className="mc-eyebrow">RESTONS EN COMMUNION</p><h1 style={{fontSize:34,fontWeight:900,color:"#08245c"}}>Info MC2G — Événements à venir</h1><p className="muted">Consultez les prochains événements, cultes, temps de prière, formations et rendez-vous de la communauté MC2G.</p>
  {error?<section className="panel" style={{padding:22,marginTop:24}}><h2 style={{fontSize:20,fontWeight:800}}>Le calendrier sera bientôt disponible</h2><p className="muted">Les événements seront affichés dès que le calendrier aura été activé dans la base de données MC2G.</p></section>:events&&events.length?<EventCalendarList events={events} registeredIds={(registrations||[]).map(item=>item.event_id)} canRegister={!!user}/>:<section className="panel" style={{padding:28,marginTop:24,textAlign:"center"}}><div style={{fontSize:42,color:"#d9a51e"}}>▦</div><h2 style={{fontSize:21,fontWeight:800}}>Aucun événement publié pour le moment</h2><p className="muted">Les prochains rendez-vous de la MC2G apparaîtront ici dès leur publication.</p></section>}
 </main>;
}
