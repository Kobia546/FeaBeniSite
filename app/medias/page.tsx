import { createClient } from "@/lib/supabase/server";
import ReplayLibrary from "./ReplayLibrary";
export const metadata={title:"Diffusion en direct & Médias | MC2G"};
export const dynamic="force-dynamic";
const youtubeChannel="https://www.youtube.com/@charismatictvofficiel9636";
async function UpcomingBroadcasts(){const supabase=await createClient();const {data}=await supabase.from("church_broadcasts").select("id,title,description,category,scheduled_at,youtube_video_id,status").eq("published",true).in("status",["scheduled","live"]).gte("scheduled_at",new Date(Date.now()-6*60*60*1000).toISOString()).order("scheduled_at",{ascending:true}).limit(20);if(!data?.length)return <p className="muted">Aucun culte ou rendez-vous audiovisuel n’est actuellement annoncé.</p>;const special=data.filter(item=>item.category==="Événement spécial");const regular=data.filter(item=>item.category!=="Événement spécial");const renderItems=(items:typeof data)=><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:14,marginTop:14}}>{items.map(item=><article key={item.id} style={{border:"1px solid #e5eaf3",borderRadius:14,padding:16}}><p className="mc-eyebrow">{item.category} · {item.status==="live"?"EN DIRECT":"À VENIR"}</p><h3 style={{fontWeight:850,fontSize:18}}>{item.title}</h3><p style={{fontWeight:750,color:"#2459b5",marginTop:8}}>{new Intl.DateTimeFormat("fr-FR",{dateStyle:"full",timeStyle:"short",timeZone:"Africa/Abidjan"}).format(new Date(item.scheduled_at))}</p>{item.description&&<p className="muted" style={{fontSize:13,marginTop:8}}>{item.description}</p>}{item.youtube_video_id&&<a href={"https://www.youtube.com/watch?v="+item.youtube_video_id} target="_blank" rel="noreferrer">Voir sur YouTube ↗</a>}</article>)}</div>;return <div>{special.length>0&&<section style={{marginTop:20}}><p className="mc-eyebrow">TEMPS FORTS DE LA COMMUNAUTÉ</p><h3 style={{fontSize:20,fontWeight:900,color:"#09245b"}}>Événements spéciaux</h3>{renderItems(special)}</section>}{regular.length>0&&<section style={{marginTop:special.length?24:0}}><h3 style={{fontSize:20,fontWeight:900,color:"#09245b"}}>Cultes et rendez-vous réguliers</h3>{renderItems(regular)}</section>}</div>;}

export default async function MediasPage(){
 const supabase=await createClient();
 const {data:stream}=await supabase.from("church_live_stream").select("enabled,youtube_video_id,title,description,scheduled_at").eq("id",true).maybeSingle();
 const {data:liveBroadcast}=await supabase.from("church_broadcasts").select("id,title,description,youtube_video_id,scheduled_at,category").eq("published",true).eq("status","live").not("youtube_video_id","is",null).order("scheduled_at",{ascending:false}).limit(1).maybeSingle();
 const liveVideoId=liveBroadcast?.youtube_video_id||(stream?.enabled?stream.youtube_video_id:null);
 const liveTitle=liveBroadcast?.title||stream?.title||"Culte en direct";
 const liveDescription=liveBroadcast?.description||stream?.description;
 const isScheduled=!!stream?.scheduled_at&&new Date(stream.scheduled_at).getTime()>Date.now();
 return <main className="wrap" style={{maxWidth:1100,margin:"0 auto",padding:"42px 20px"}}>
  <p className="mc-eyebrow">RESTONS CONNECTÉS</p>
  <h1 style={{fontSize:34,fontWeight:900,color:"#08245c"}}>Diffusion en direct & Médias</h1>
  <p className="muted">Suivez les cultes, enseignements et temps forts de la Maison Charismatique de la 2nde Gloire.</p>
  <section id="reseaux-sociaux" className="panel mc-social-networks" style={{marginTop:20,padding:20}}>
   <p className="mc-eyebrow">RESTONS EN LIEN</p>
   <h2 style={{fontSize:24,fontWeight:850,color:"#102b5c"}}>Retrouvez MC2G sur les réseaux sociaux</h2>
   <p className="muted">Suivez les publications, enseignements et actualités de la communauté sur les comptes officiels disponibles.</p>
   <div className="mc-social-network-links">
    <a href="https://www.facebook.com/maisoncharismatiquedeladeuxiemegloire/" target="_blank" rel="noreferrer">Facebook <span>↗</span></a>
    <a href="https://www.youtube.com/@charismatictvofficiel9636" target="_blank" rel="noreferrer">YouTube <span>↗</span></a>
    <a href="https://www.tiktok.com/@fea_benidedieu_officiel" target="_blank" rel="noreferrer">TikTok <span>↗</span></a>
    <span className="mc-social-network-pending">Instagram · lien officiel à renseigner</span>
    <span className="mc-social-network-pending">X · lien officiel à renseigner</span>
   </div>
  </section>
  <section className="panel" style={{marginTop:24,padding:20}}><p className="mc-eyebrow">AGENDA AUDIOVISUEL</p><h2 style={{fontSize:24,fontWeight:800}}>Prochains cultes et diffusions</h2><UpcomingBroadcasts/></section>
  <section className="panel" style={{marginTop:24,padding:20}}>
   <p className="mc-eyebrow">CÉLÉBRATIONS</p><h2 style={{fontSize:24,fontWeight:800}}>{liveTitle}</h2>
   {liveVideoId?<><div style={{aspectRatio:"16 / 9",marginTop:16}}><iframe src={"https://www.youtube-nocookie.com/embed/"+liveVideoId} title={liveTitle} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen style={{width:"100%",height:"100%",border:0,borderRadius:12}}/></div>{liveDescription&&<p className="muted" style={{marginTop:12}}>{liveDescription}</p>}<p style={{color:"#16834a",fontWeight:800,marginTop:12}}>● {liveBroadcast?"Diffusion signalée en direct":"Lecteur publié par l’équipe MC2G"}</p></>:<div style={{marginTop:16,padding:28,textAlign:"center",borderRadius:12,background:"#edf2fb"}}><div style={{fontSize:42,color:"#d9a51e"}}>▶</div><h3 style={{fontWeight:800}}>{isScheduled?"Prochaine diffusion programmée":"Aucun direct actuellement"}</h3>{isScheduled&&<p className="muted" style={{marginTop:8}}>{new Intl.DateTimeFormat("fr-FR",{dateStyle:"full",timeStyle:"short",timeZone:"Africa/Abidjan"}).format(new Date(stream!.scheduled_at!))}</p>}{stream?.description&&<p className="muted" style={{marginTop:8}}>{stream.description}</p>}<p className="muted" style={{marginTop:8}}>Le lecteur apparaîtra ici lorsque l’équipe audiovisuelle activera la diffusion.</p></div>}
   <p style={{marginTop:16}}><a href={youtubeChannel} target="_blank" rel="noreferrer">Ouvrir la chaîne officielle sur YouTube ↗</a></p>
  </section>
  <section className="panel" style={{marginTop:18,padding:20}}>
   <p className="mc-eyebrow">VIDÉOTHÈQUE MC2G</p><h2 style={{fontSize:24,fontWeight:800}}>Prédications & rediffusions</h2>
   <p className="muted">Retrouvez les messages et enseignements publiés par CHARISMATIC TV OFFICIEL.</p>
   <a href={youtubeChannel+"/videos"} target="_blank" rel="noreferrer">Consulter toutes les vidéos de la chaîne ↗</a>
   <ReplayLibrary items={(await supabase.from("church_replays").select("id,title,description,youtube_video_id,category,published_at").eq("published",true).order("published_at",{ascending:false})).data||[]}/>
  </section>
 </main>;
}
