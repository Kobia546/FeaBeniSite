"use client";
import {useEffect,useMemo,useState} from "react";
import {createClient} from "@/lib/supabase/client";
type Seq={id:string;position:number;sequence_type:string;title:string;body:string|null;media_url:string|null;duration_seconds:number;auto_advance:boolean};
type Service={id:string;title:string;active_sequence_id:string|null;mc2g_smart_culte_sequences:Seq[]};
export default function SmartCulteProjection({service}:{service:Service}){
 const items=useMemo(()=>[...(service.mc2g_smart_culte_sequences||[])].sort((a,b)=>a.position-b.position),[service.mc2g_smart_culte_sequences]);
 const [activeId,setActiveId]=useState(service.active_sequence_id||items[0]?.id||null);
 const [connection,setConnection]=useState("Connexion en cours…");
 const [manualIndex,setManualIndex]=useState<number|null>(null);
 const index=manualIndex!==null?manualIndex:Math.max(0,items.findIndex(x=>x.id===activeId));
 const item=items[index];
 useEffect(()=>{
  const db=createClient();
  const channel=db.channel("smart-culte-projection-"+service.id)
   .on("postgres_changes",{event:"UPDATE",schema:"public",table:"mc2g_smart_culte_services",filter:"id=eq."+service.id},(payload)=>{
    const next=payload.new as {active_sequence_id?:string|null;status?:string};
    if(next.status==="live"&&next.active_sequence_id){setActiveId(next.active_sequence_id);setManualIndex(null);}
   })
   .subscribe((status)=>setConnection(status==="SUBSCRIBED"?"Régie connectée":"Connexion en attente"));
  return()=>{db.removeChannel(channel);};
 },[service.id]);
 useEffect(()=>{if(!item?.auto_advance||!item.duration_seconds||manualIndex!==null)return;const timer=window.setTimeout(()=>{const next=items[Math.min(index+1,items.length-1)];if(next){const db=createClient();void db.from("mc2g_smart_culte_services").update({active_sequence_id:next.id}).eq("id",service.id);}},item.duration_seconds*1000);return()=>window.clearTimeout(timer);},[index,item,items,manualIndex,service.id]);
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==="ArrowRight"||e.key===" "){e.preventDefault();setManualIndex(v=>Math.min((v??index)+1,items.length-1));}if(e.key==="ArrowLeft"){e.preventDefault();setManualIndex(v=>Math.max((v??index)-1,0));}};window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key);},[index,items.length]);
 const media=item?.media_url||"";
 const isVideo=item?.sequence_type==="video"||/\\.(mp4|webm|ogg)(\\?|$)/i.test(media);
 const isImage=item?.sequence_type==="image"||/\\.(png|jpe?g|gif|webp)(\\?|$)/i.test(media);
 return <main style={{minHeight:"100vh",background:"#030b1d",color:"#fff",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"5vw",textAlign:"center",overflow:"hidden"}}>
 <div style={{position:"fixed",top:20,left:24,right:24,display:"flex",justifyContent:"space-between",gap:12,color:"#d4b65c",fontSize:13,fontWeight:900,letterSpacing:2}}><span>MC2G · SMART CULTE</span><span>{index+1} / {items.length}</span></div>
 {item?<section style={{width:"100%",maxWidth:1600}}><p style={{color:"#e4c66a",fontSize:16,letterSpacing:3,textTransform:"uppercase"}}>{item.sequence_type==="song"?"LOUANGE":item.sequence_type==="scripture"?"PAROLE DE DIEU":item.sequence_type==="prayer"?"PRIÈRE":item.sequence_type==="sermon"?"ENSEIGNEMENT":item.sequence_type.toUpperCase()}</p><h1 style={{fontSize:"clamp(38px,7vw,88px)",lineHeight:1.12,fontWeight:900,margin:"20px 0 32px"}}>{item.title}</h1>{item.body&&<p style={{fontSize:"clamp(24px,4vw,54px)",lineHeight:1.5,whiteSpace:"pre-wrap",maxWidth:1200,margin:"0 auto"}}>{item.body}</p>}{media&&isImage&&<img src={media} alt={item.title} style={{display:"block",maxWidth:"90vw",maxHeight:"65vh",objectFit:"contain",margin:"24px auto"}}/>}{media&&isVideo&&<video src={media} autoPlay muted controls playsInline style={{width:"min(90vw,1400px)",maxHeight:"68vh",margin:"20px auto"}}/>}{media&&!isImage&&!isVideo&&<a href={media} target="_blank" rel="noreferrer" style={{display:"inline-block",marginTop:24,color:"#e4c66a"}}>Ouvrir le média ↗</a>}</section>:<p>Aucune séquence dans ce culte.</p>}
 <div style={{position:"fixed",bottom:22,left:20,right:20,display:"flex",justifyContent:"center",gap:12}}><button onClick={()=>setManualIndex(v=>Math.max(0,(v??index)-1))} style={{padding:"12px 22px",borderRadius:30,border:"1px solid #ffffff55",background:"#ffffff12",color:"#fff"}}>← Précédent</button><button onClick={()=>setManualIndex(v=>Math.min((v??index)+1,items.length-1))} style={{padding:"12px 22px",borderRadius:30,border:0,background:"#e4c66a",color:"#071631",fontWeight:900}}>Suivant →</button></div>
 <div style={{position:"fixed",bottom:7,right:12,fontSize:10,color:"#8794ad"}}>{connection} · OBS Browser Source · Flèches ← →</div></main>;
}
