"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const field:React.CSSProperties={width:"100%",padding:12,border:"1px solid #d8e0ec",borderRadius:9,color:"#172b4d",background:"#fff",font:"inherit"};
const button:React.CSSProperties={background:"#0b3475",color:"#fff",padding:"12px 18px",border:0,borderRadius:10,fontWeight:900,cursor:"pointer"};

export default function TvProgramUploader(){
 const router=useRouter();
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 async function submit(formData:FormData){
  setBusy(true);setMessage("");
  try{
   const title=String(formData.get("title")||"").trim();
   const showName=String(formData.get("show_name")||"Émission spéciale");
   const episodeTitle=String(formData.get("episode_title")||"").trim();
   const episodeNumber=String(formData.get("episode_number")||"").trim();
   const scheduledAt=String(formData.get("scheduled_at")||"").trim();
   const raw=String(formData.get("youtube_url")||"").trim();
   const file=formData.get("video_file");
   const videoFile=file instanceof File&&file.size>0?file:null;
   let youtubeId="";
   if(/^[A-Za-z0-9_-]{11}$/.test(raw)) youtubeId=raw;
   else if(raw){
    try{
     const parsed=new URL(raw);
     if(parsed.hostname==="youtu.be") youtubeId=parsed.pathname.split("/").filter(Boolean)[0]||"";
     else if(parsed.hostname.endsWith("youtube.com")) youtubeId=parsed.searchParams.get("v")||parsed.pathname.split("/").filter(Boolean).pop()||"";
    }catch{}
    if(!/^[A-Za-z0-9_-]{11}$/.test(youtubeId)) youtubeId="";
   }
   if(!title)throw new Error("Le titre de la vidéo est obligatoire.");
   if(!episodeTitle)throw new Error("Le nom de l’épisode est obligatoire.");
   if(!episodeNumber || !Number.isInteger(Number(episodeNumber)) || Number(episodeNumber)<1)throw new Error("Indiquez un numéro d’épisode valide.");
   if(!scheduledAt)throw new Error("La date et l’heure de diffusion sont obligatoires.");
   if(Boolean(videoFile)===Boolean(youtubeId))throw new Error("Choisissez un seul mode : importer un fichier ou fournir un lien YouTube.");
   const supabase=createClient();
   let mediaUrl:string|null=null,mediaPath:string|null=null;
   if(videoFile){
    const allowed=["video/mp4","video/webm","video/quicktime"];
    if(!allowed.includes(videoFile.type))throw new Error("Format non accepté. Utilisez MP4, WebM ou MOV.");
    if(videoFile.size>100*1024*1024)throw new Error("La vidéo dépasse la limite de 100 Mo.");
    const {data:{user}}=await supabase.auth.getUser();
    if(!user)throw new Error("Votre session a expiré. Reconnectez-vous.");
    const safeName=videoFile.name.replace(/[^a-zA-Z0-9._-]/g,"-");
    mediaPath=`${user.id}/${crypto.randomUUID()}-${safeName}`;
    const {error:uploadError}=await supabase.storage.from("mc2g-tv-videos").upload(mediaPath,videoFile,{contentType:videoFile.type,upsert:false});
    if(uploadError)throw new Error("Échec de l’import : "+uploadError.message);
    mediaUrl=supabase.storage.from("mc2g-tv-videos").getPublicUrl(mediaPath).data.publicUrl;
   }
   const {data:last}=await supabase.from("church_tv_programs").select("sort_order").order("sort_order",{ascending:false}).limit(1).maybeSingle();
   const {error}=await supabase.from("church_tv_programs").insert({
    title,youtube_video_id:youtubeId||null,source_type:videoFile?"upload":"youtube",media_url:mediaUrl,media_path:mediaPath,
    description:String(formData.get("description")||"").trim()||null,
    category:showName,show_name:showName,episode_title:episodeTitle||title,
    episode_number:episodeNumber?Number(episodeNumber):null,scheduled_at:scheduledAt?new Date(scheduledAt+":00Z").toISOString():null,
    sort_order:(last?.sort_order||0)+1,created_by:(await supabase.auth.getUser()).data.user?.id
   });
   if(error)throw new Error("Enregistrement impossible : "+error.message);
   setMessage("Publication ajoutée au calendrier de diffusion MC2G TV.");
   (document.getElementById("mc2g-tv-upload-form") as HTMLFormElement)?.reset();
   router.refresh();
  }catch(error){setMessage(error instanceof Error?error.message:"Une erreur est survenue.");}
  finally{setBusy(false);}
 }
 return <section className="panel" style={{padding:20,marginTop:18}}>
  <h2 style={{fontSize:21,fontWeight:900}}>Planifier une publication MC2G TV</h2>
  <form id="mc2g-tv-upload-form" action={submit} style={{display:"grid",gap:12,marginTop:14}}>
   <label style={{display:"grid",gap:6,fontWeight:800,fontSize:13}}>Émission MC2G<select name="show_name" required style={field}><option value="Atmosphère de louange">Atmosphère de louange</option><option value="Événement MC2G">Événement MC2G</option><option value="Culte">Culte</option><option value="Enseignement">Enseignement</option><option value="Miracle">Miracle</option><option value="Prophétie">Prophétie</option><option value="Annonce et actualités MC2G">Annonce et actualités MC2G</option><option value="Témoignage vivant">Témoignage vivant</option><option value="Message du leader">Message du leader</option><option value="Miracles">Miracles</option><option value="Temps de prière">Temps de prière</option><option value="Programme MC2G">Programme MC2G</option></select></label>
   <label style={{display:"grid",gap:6,fontWeight:800,fontSize:13}}>Titre de la vidéo / épisode<input name="title" required maxLength={160} placeholder="Ex. : La puissance de la prière" style={field}/></label>
   <label style={{display:"grid",gap:6,fontWeight:800,fontSize:13}}>Nom de l’épisode<input name="episode_title" required maxLength={160} placeholder="Ex. : Épisode 1 — La foi qui transforme" style={field}/></label>
   <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:10}}>
    <label style={{display:"grid",gap:6,fontWeight:800,fontSize:13}}>Numéro d’épisode<input name="episode_number" type="number" required min="1" step="1" placeholder="1" style={field}/></label>
    <label style={{display:"grid",gap:6,fontWeight:800,fontSize:13}}>Date et heure de diffusion<input name="scheduled_at" type="datetime-local" required style={field}/></label>
   </div>
   <label style={{display:"grid",gap:6,fontWeight:800,fontSize:13}}>Importer un fichier vidéo (MP4, WebM ou MOV · 100 Mo maximum)<input name="video_file" type="file" accept="video/mp4,video/webm,video/quicktime" style={field}/></label>
   <p style={{fontSize:12,color:"#64748b",margin:"-4px 0"}}>Ou ajoutez une vidéo hébergée sur YouTube :</p>
   <label style={{display:"grid",gap:6,fontWeight:800,fontSize:13}}>Lien YouTube (facultatif si vous importez un fichier)<input name="youtube_url" placeholder="https://www.youtube.com/watch?v=..." style={field}/></label>
   <label style={{display:"grid",gap:6,fontWeight:800,fontSize:13}}>Description<textarea name="description" rows={3} maxLength={500} style={field}/></label>
   {message&&<p role="status" style={{fontSize:13,color:message.startsWith("Publication ajoutée")?"#16834a":"#b42318"}}>{message}</p>}
   <button type="submit" disabled={busy} style={{...button,opacity:busy ? 0.65 : 1}}>{busy?"Import en cours…":"Ajouter à la programmation →"}</button>
  </form>
 </section>;
}
