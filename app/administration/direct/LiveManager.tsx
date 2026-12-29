"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
type LiveConfig={enabled:boolean;youtube_video_id:string|null;title:string;description:string|null;scheduled_at:string|null};
function getVideoId(value:string){
 const raw=value.trim();
 if(/^[A-Za-z0-9_-]{11}$/.test(raw)) return raw;
 try {
  const u=new URL(raw);
  if(u.hostname==="youtu.be") return u.pathname.split("/").filter(Boolean)[0]||"";
  if(u.hostname.endsWith("youtube.com")||u.hostname.endsWith("youtube-nocookie.com")) {
   return u.searchParams.get("v")||u.pathname.split("/").filter(Boolean).at(-1)||"";
  }
 } catch {}
 return "";
}
export default function LiveManager({initial}:{initial:LiveConfig}){
 const [enabled,setEnabled]=useState(initial.enabled);
 const [videoId,setVideoId]=useState(initial.youtube_video_id||"");
 const [title,setTitle]=useState(initial.title||"Culte en direct MC2G");
 const [description,setDescription]=useState(initial.description||"");
 const [scheduledAt,setScheduledAt]=useState(initial.scheduled_at?new Date(initial.scheduled_at).toISOString().slice(0,16):"");
 const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");
 async function save(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setBusy(true);setMessage("");
  const id=videoId.trim()?getVideoId(videoId):"";
  if(videoId.trim()&&!/^[A-Za-z0-9_-]{11}$/.test(id)){setMessage("Lien YouTube invalide. Collez le lien d'une vidéo ou d'un direct YouTube.");setBusy(false);return;}
  if(enabled&&!id){setMessage("Ajoutez le lien ou l'identifiant YouTube avant d'activer le lecteur.");setBusy(false);return;}
  const supabase=createClient();
  const {data:{user}}=await supabase.auth.getUser();
  const {error}=await supabase.from("church_live_stream").upsert({id:true,enabled,youtube_video_id:id||null,title:title.trim()||"Culte en direct MC2G",description:description.trim()||null,scheduled_at:scheduledAt?new Date(scheduledAt).toISOString():null,updated_at:new Date().toISOString(),updated_by:user?.id||null},{onConflict:"id"});
  setMessage(error?error.message:"Configuration enregistrée. Le site public sera mis à jour.");
  setBusy(false);
 }
 return <form onSubmit={save} className="panel" style={{padding:22,marginTop:20}}>
 <h2 style={{fontSize:22,fontWeight:900,color:"#08245c"}}>Configuration de la diffusion</h2>
 <p className="muted">Renseignez uniquement le lien public YouTube. La clé RTMP reste confidentielle dans le logiciel de régie : ne la saisissez jamais sur le site.</p>
 <label style={{display:"block",marginTop:14,fontWeight:700}}>Titre du direct<input value={title} onChange={e=>setTitle(e.target.value)} maxLength={180} required style={{display:"block",width:"100%",padding:12,marginTop:6,border:"1px solid #d8e0ec",borderRadius:9}}/></label>
 <label style={{display:"block",marginTop:14,fontWeight:700}}>Lien YouTube ou identifiant de la vidéo<input value={videoId} onChange={e=>setVideoId(e.target.value)} placeholder="https://www.youtube.com/watch?v=XXXXXXXXXXX" style={{display:"block",width:"100%",padding:12,marginTop:6,border:"1px solid #d8e0ec",borderRadius:9}}/></label>
 <label style={{display:"block",marginTop:14,fontWeight:700}}>Description<textarea value={description} onChange={e=>setDescription(e.target.value)} rows={3} maxLength={1000} style={{display:"block",width:"100%",padding:12,marginTop:6,border:"1px solid #d8e0ec",borderRadius:9}}/></label>
 <label style={{display:"block",marginTop:14,fontWeight:700}}>Date et heure prévues<input type="datetime-local" value={scheduledAt} onChange={e=>setScheduledAt(e.target.value)} style={{display:"block",width:"100%",padding:12,marginTop:6,border:"1px solid #d8e0ec",borderRadius:9}}/></label>
 <label style={{display:"flex",alignItems:"center",gap:10,marginTop:18,fontWeight:800}}><input type="checkbox" checked={enabled} onChange={e=>setEnabled(e.target.checked)}/> Afficher le lecteur sur le site public</label>
 <button disabled={busy} className="mc-member-btn" style={{marginTop:18}}>{busy?"Enregistrement…":"Enregistrer la configuration"}</button>
 {message&&<p role="status" style={{fontWeight:700,marginTop:12}}>{message}</p>}
 </form>;
}
