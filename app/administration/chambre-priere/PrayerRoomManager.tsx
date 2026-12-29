"use client";
import {useRef,useState} from "react";
import {createClient} from "@/lib/supabase/client";
type Audio={id:string;title:string;description:string|null;category:string;audio_url:string;sort_order:number;is_published:boolean};
type Reading={id:string;title:string;reference:string;content:string;reflection:string|null;prayer:string|null;reading_date:string;is_published:boolean};
type Meditation={id:string;title:string;summary:string|null;content:string;scripture_reference:string|null;is_published:boolean};
type Program={id:string;title:string;description:string|null;theme:string|null;starts_at:string;ends_at:string|null;meeting_url:string|null;is_published:boolean};
type Props={audios:Audio[];readings:Reading[];meditations:Meditation[];programs:Program[]};
const field:React.CSSProperties={width:"100%",padding:"11px 12px",border:"1px solid #d7e0ed",borderRadius:9,background:"#fff",color:"#10234e"};
const panel:React.CSSProperties={background:"#fff",border:"1px solid #e2e8f0",borderRadius:15,padding:18,marginBottom:15};
export default function PrayerRoomManager(initial:Props){
 const [audios,setAudios]=useState(initial.audios),[readings,setReadings]=useState(initial.readings),[meditations,setMeditations]=useState(initial.meditations),[programs,setPrograms]=useState(initial.programs);
 const [kind,setKind]=useState("audio"),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 const [title,setTitle]=useState(""),[description,setDescription]=useState(""),[category,setCategory]=useState("Prière guidée"),[reference,setReference]=useState(""),[content,setContent]=useState(""),[reflection,setReflection]=useState(""),[prayer,setPrayer]=useState(""),[date,setDate]=useState(new Date().toISOString().slice(0,10)),[theme,setTheme]=useState(""),[starts,setStarts]=useState(""),[ends,setEnds]=useState(""),[meeting,setMeeting]=useState(""),[summary,setSummary]=useState(""),[audioFile,setAudioFile]=useState<File|null>(null),[audioUrl,setAudioUrl]=useState("");
 const [recording,setRecording]=useState(false),[recordedBlob,setRecordedBlob]=useState<Blob|null>(null),[recordedPreview,setRecordedPreview]=useState("");
 const recorderRef=useRef<MediaRecorder|null>(null),streamRef=useRef<MediaStream|null>(null),chunksRef=useRef<Blob[]>([]);
 async function startRecording(){
  setMessage("");
  if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==="undefined"){setMessage("L’enregistrement direct n’est pas pris en charge par ce navigateur. Importez un audio ou utilisez un lien direct.");return;}
  try{
   const stream=await navigator.mediaDevices.getUserMedia({audio:true});
   streamRef.current=stream;
   const mime=["audio/mp4","audio/webm;codecs=opus","audio/webm","audio/ogg;codecs=opus"].find(v=>MediaRecorder.isTypeSupported(v));
   const recorder=mime?new MediaRecorder(stream,{mimeType:mime}):new MediaRecorder(stream);
   chunksRef.current=[];
   recorder.ondataavailable=e=>{if(e.data.size>0)chunksRef.current.push(e.data);};
   recorder.onstop=()=>{
    const blob=new Blob(chunksRef.current,{type:recorder.mimeType||"audio/webm"});
    setRecordedBlob(blob);
    setRecordedPreview(old=>{if(old)URL.revokeObjectURL(old);return URL.createObjectURL(blob);});
    stream.getTracks().forEach(track=>track.stop());
    streamRef.current=null;
    setRecording(false);
    setMessage("Enregistrement terminé. Vérifiez l’audio puis publiez-le.");
   };
   recorder.onerror=()=>{setMessage("Une erreur est survenue pendant l’enregistrement.");setRecording(false);stream.getTracks().forEach(track=>track.stop());};
   recorderRef.current=recorder;
   recorder.start();
   setRecording(true);
   setRecordedBlob(null);
   setRecordedPreview(old=>{if(old)URL.revokeObjectURL(old);return "";});
  }catch(e){setMessage(e instanceof Error?e.message:"Impossible d’accéder au microphone. Vérifiez l’autorisation du navigateur.");}
 }
 function stopRecording(){if(recorderRef.current&&recorderRef.current.state!=="inactive")recorderRef.current.stop();}
 const supabase=createClient();
 async function save(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setBusy(true);setMessage("");
  try{
   let url=audioUrl;
   const uploadBlob=audioFile||recordedBlob;
   if(kind==="audio"&&uploadBlob){
    const originalName=audioFile?.name||(recordedBlob?.type.includes("mp4")?"enregistrement-direct.m4a":recordedBlob?.type.includes("ogg")?"enregistrement-direct.ogg":"enregistrement-direct.webm");
    const safe=originalName.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-zA-Z0-9._-]/g,"-");
    const path="library/"+Date.now()+"-"+safe;
    const {error}=await supabase.storage.from("prayer-room-audio").upload(path,uploadBlob,{contentType:uploadBlob.type||"audio/mpeg",upsert:false});
    if(error)throw error;url=supabase.storage.from("prayer-room-audio").getPublicUrl(path).data.publicUrl;
   }
   let table="",payload:any={title,is_published:true};
   if(kind==="audio"){if(recording)throw new Error("Arrêtez l’enregistrement avant de publier.");if(!url)throw new Error("Enregistrez une prière, importez un fichier audio ou ajoutez un lien direct.");table="prayer_room_audios";payload={...payload,description:description||null,category,audio_url:url,sort_order:audios.length};}
   if(kind==="reading"){if(!reference||!content)throw new Error("La référence et le texte biblique sont obligatoires.");table="prayer_room_readings";payload={...payload,reference,content,reflection:reflection||null,prayer:prayer||null,reading_date:date};}
   if(kind==="meditation"){if(!content)throw new Error("Le contenu de la méditation est obligatoire.");table="prayer_room_meditations";payload={...payload,summary:summary||null,content,scripture_reference:reference||null};}
   if(kind==="program"){if(!starts)throw new Error("La date de début est obligatoire.");table="prayer_room_programs";payload={...payload,description:description||null,theme:theme||null,starts_at:new Date(starts).toISOString(),ends_at:ends?new Date(ends).toISOString():null,meeting_url:meeting||null};}
   const {data,error}=await supabase.from(table).insert(payload).select().single();if(error)throw error;
   if(kind==="audio")setAudios(v=>[data as Audio,...v]);if(kind==="reading")setReadings(v=>[data as Reading,...v]);if(kind==="meditation")setMeditations(v=>[data as Meditation,...v]);if(kind==="program")setPrograms(v=>[data as Program,...v]);
   setMessage("Contenu publié avec succès.");setTitle("");setDescription("");setReference("");setContent("");setReflection("");setPrayer("");setSummary("");setTheme("");setMeeting("");setAudioFile(null);setAudioUrl("");setRecordedBlob(null);setRecordedPreview(old=>{if(old)URL.revokeObjectURL(old);return "";});
  }catch(e){setMessage(e instanceof Error?e.message:"Une erreur est survenue.");}finally{setBusy(false);}
 }
 async function remove(table:string,id:string){
  if(!window.confirm("Confirmer la suppression de ce contenu ?"))return;
  const {error}=await supabase.from(table).delete().eq("id",id);setMessage(error?"Suppression refusée : "+error.message:"Contenu supprimé.");
  if(!error){if(table==="prayer_room_audios")setAudios(v=>v.filter(x=>x.id!==id));if(table==="prayer_room_readings")setReadings(v=>v.filter(x=>x.id!==id));if(table==="prayer_room_meditations")setMeditations(v=>v.filter(x=>x.id!==id));if(table==="prayer_room_programs")setPrograms(v=>v.filter(x=>x.id!==id));}
 }
 const sections=[["Prières audio",audios,"prayer_room_audios"],["Lectures bibliques",readings,"prayer_room_readings"],["Méditations",meditations,"prayer_room_meditations"],["Programmes d’intercession",programs,"prayer_room_programs"]] as const;
 return <main style={{maxWidth:1120,margin:"0 auto",padding:"30px 18px 60px",color:"#10234e"}}>
 <a href="/administration" style={{fontWeight:800,color:"#174b91"}}>← Tableau de bord</a><p style={{fontSize:11,fontWeight:900,letterSpacing:2,color:"#a47713",marginTop:24}}>ESPACE SPIRITUEL MC2G</p><h1 style={{fontSize:"clamp(27px,4vw,36px)",fontWeight:950,margin:"6px 0"}}>Gestion de l’Autel de prière</h1><p style={{color:"#687791",lineHeight:1.6}}>Importez les enregistrements existants, ajoutez de nouvelles productions audio, les lectures bibliques, méditations et programmes d’intercession.</p>
 <section style={panel}><h2 style={{fontSize:19,fontWeight:900,margin:"0 0 15px"}}>Ajouter un contenu</h2><form onSubmit={save} style={{display:"grid",gap:12}}>
 <label>Type de contenu<select style={field} value={kind} onChange={e=>setKind(e.target.value)}><option value="audio">Prière audio</option><option value="reading">Lecture biblique</option><option value="meditation">Méditation</option><option value="program">Programme d’intercession</option></select></label>
 <label>Titre<input required style={field} value={title} onChange={e=>setTitle(e.target.value)} maxLength={180}/></label>
 {kind==="audio"&&<><div style={{display:"grid",gap:10,padding:14,border:"1px solid #dbe4f0",borderRadius:12,background:"#f8faff"}}><strong>Enregistrement direct avec le microphone</strong><p style={{margin:0,fontSize:13,color:"#687791"}}>Enregistrez une prière depuis votre téléphone ou votre ordinateur, puis écoutez-la avant publication.</p><div style={{display:"flex",gap:8,flexWrap:"wrap"}}><button type="button" disabled={recording||busy} onClick={startRecording} style={{border:0,borderRadius:9,padding:"11px 14px",background:"#b42335",color:"#fff",fontWeight:850}}>● Démarrer l’enregistrement</button><button type="button" disabled={!recording||busy} onClick={stopRecording} style={{border:0,borderRadius:9,padding:"11px 14px",background:"#08245c",color:"#fff",fontWeight:850}}>■ Arrêter</button></div>{recording&&<p role="status" style={{margin:0,color:"#b42335",fontWeight:800}}>Enregistrement en cours…</p>}{recordedPreview&&<div style={{display:"grid",gap:6}}><strong style={{fontSize:13}}>Écouter l’enregistrement</strong><audio controls src={recordedPreview} style={{width:"100%"}}/></div>}</div><label>Importer un audio (MP3, M4A, WAV)<input type="file" accept="audio/*" style={field} onChange={e=>{setAudioFile(e.target.files?.[0]||null);}}/></label><label>Ou lien direct vers le fichier audio<input type="url" style={field} value={audioUrl} onChange={e=>setAudioUrl(e.target.value)} placeholder="https://…"/></label><label>Catégorie<select style={field} value={category} onChange={e=>setCategory(e.target.value)}>{["Prière guidée","Prière du matin","Prière du soir","Guérison","Délivrance","Reconnaissance","Adoration","Intercession","Enseignement audio"].map(v=><option key={v}>{v}</option>)}</select></label><label>Description<textarea style={field} rows={3} value={description} onChange={e=>setDescription(e.target.value)}/></label></>}
 {kind==="reading"&&<><label>Référence biblique<input required style={field} value={reference} onChange={e=>setReference(e.target.value)} placeholder="Psaume 23"/></label><label>Texte de lecture<textarea required style={field} rows={7} value={content} onChange={e=>setContent(e.target.value)}/></label><label>Réflexion<textarea style={field} rows={4} value={reflection} onChange={e=>setReflection(e.target.value)}/></label><label>Prière proposée<textarea style={field} rows={4} value={prayer} onChange={e=>setPrayer(e.target.value)}/></label><label>Date de lecture<input type="date" style={field} value={date} onChange={e=>setDate(e.target.value)}/></label></>}
 {kind==="meditation"&&<><label>Référence biblique<input style={field} value={reference} onChange={e=>setReference(e.target.value)}/></label><label>Résumé<textarea style={field} rows={2} value={summary} onChange={e=>setSummary(e.target.value)}/></label><label>Contenu<textarea required style={field} rows={8} value={content} onChange={e=>setContent(e.target.value)}/></label></>}
 {kind==="program"&&<><label>Thème<input style={field} value={theme} onChange={e=>setTheme(e.target.value)}/></label><label>Description<textarea style={field} rows={3} value={description} onChange={e=>setDescription(e.target.value)}/></label><label>Début<input required type="datetime-local" style={field} value={starts} onChange={e=>setStarts(e.target.value)}/></label><label>Fin<input type="datetime-local" style={field} value={ends} onChange={e=>setEnds(e.target.value)}/></label><label>Lien de réunion (facultatif)<input type="url" style={field} value={meeting} onChange={e=>setMeeting(e.target.value)}/></label></>}
 <button disabled={busy} style={{border:0,borderRadius:10,padding:13,background:"#08245c",color:"#fff",fontWeight:900}}>{busy?"Enregistrement…":"Enregistrer et publier"}</button></form>{message&&<p role="status" style={{padding:12,background:"#f1f5fb",borderRadius:9,marginTop:12}}>{message}</p>}</section>
 <h2 style={{fontSize:21,fontWeight:900,margin:"28px 0 13px"}}>Contenus enregistrés</h2>{sections.map(([label,items,table])=><section key={table} style={panel}><h3 style={{fontWeight:900,fontSize:16}}>{label} · {items.length}</h3>{items.length?items.map(item=><div key={item.id} style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,borderTop:"1px solid #edf0f6",padding:"11px 0"}}><strong>{item.title}</strong><button type="button" onClick={()=>remove(table,item.id)} style={{border:"1px solid #e3b5b5",background:"#fff7f7",color:"#a32626",borderRadius:8,padding:"7px 10px"}}>Supprimer</button></div>):<p style={{color:"#7b879a",fontSize:13}}>Aucun contenu pour le moment.</p>}</section>)}
 </main>;
}
