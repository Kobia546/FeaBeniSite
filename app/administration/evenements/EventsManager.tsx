"use client";

import { useEffect,useMemo,useState } from "react";
import { createClient } from "@/lib/supabase/client";

type EventRow={id:string;title:string;category:string;description:string|null;starts_at:string;ends_at:string|null;location:string|null;image_url:string|null;published:boolean;created_at:string};
const blank={title:"",category:"Événement spécial",description:"",starts_at:"",ends_at:"",location:"",image_url:"",published:false};
function localValue(value:string|null){return value?new Date(value).toISOString().slice(0,16):"";}
function utcValue(value:string){return value?new Date(value+":00+00:00").toISOString():null;}

export default function EventsManager({initialEvents}:{initialEvents:EventRow[]}){
 const [events,setEvents]=useState(initialEvents);
 const [form,setForm]=useState(blank);
 const [editing,setEditing]=useState<string|null>(null);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 const [filter,setFilter]=useState("all");
 const [registrationCounts,setRegistrationCounts]=useState<Record<string,number>>({});
 const [selectedEvent,setSelectedEvent]=useState<string|null>(null);
 const [attendees,setAttendees]=useState<{registration_id:string;full_name:string;registered_at:string}[]>([]);
 const [attendeesLoading,setAttendeesLoading]=useState(false);
 const supabase=createClient();
 useEffect(()=>{
  let active=true;
  async function loadCounts(){
   const {data,error}=await supabase.from("event_registrations").select("event_id");
   if(!active||error)return;
   const counts:Record<string,number>={};
   for(const row of data||[])counts[row.event_id]=(counts[row.event_id]||0)+1;
   setRegistrationCounts(counts);
  }
  loadCounts();
  return ()=>{active=false;};
 },[]);
 function exportAttendees(eventTitle:string){
  if(attendees.length===0)return;
  const escapeCsv=(value:string)=>'"'+value.replaceAll('"','""')+'"';
  const rows=[["Nom du participant","Date d'inscription"],...attendees.map(person=>[
   person.full_name,
   new Intl.DateTimeFormat("fr-FR",{dateStyle:"short",timeStyle:"short",timeZone:"Africa/Abidjan"}).format(new Date(person.registered_at))
  ])];
  const csv="\uFEFF"+rows.map(row=>row.map(escapeCsv).join(";")).join("\r\n");
  const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8;"}));
  const link=document.createElement("a");
  link.href=url;
  link.download="participants-"+eventTitle.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-|-$/g,"").toLowerCase()+".csv";
  document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(url);
 }
 const shown=useMemo(()=>events.filter(e=>filter==="all"||(filter==="published"?e.published:!e.published)),[events,filter]);
 function reset(){setEditing(null);setForm(blank);}
 function edit(e:EventRow){setEditing(e.id);setForm({title:e.title,category:e.category||"Événement spécial",description:e.description||"",starts_at:localValue(e.starts_at),ends_at:localValue(e.ends_at),location:e.location||"",image_url:e.image_url||"",published:e.published});setMessage("");}
 async function save(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setMessage("");
  const starts=utcValue(form.starts_at),ends=utcValue(form.ends_at);
  if(!starts){setMessage("La date de début est obligatoire.");setBusy(false);return;}
  if(ends&&new Date(ends)<new Date(starts)){setMessage("La date de fin doit être postérieure au début.");setBusy(false);return;}
  const payload={title:form.title.trim(),category:form.category,description:form.description.trim()||null,starts_at:starts,ends_at:ends,location:form.location.trim()||null,image_url:form.image_url.trim()||null,published:form.published,updated_at:new Date().toISOString()};
  try{
   if(editing){const {data,error}=await supabase.from("church_events").update(payload).eq("id",editing).select().single();if(error)throw error;setEvents(current=>current.map(e=>e.id===editing?data as EventRow:e));setMessage("Événement modifié.");}
   else{const {data,error}=await supabase.from("church_events").insert(payload).select().single();if(error)throw error;setEvents(current=>[data as EventRow,...current].sort((a,b)=>a.starts_at.localeCompare(b.starts_at)));setMessage("Événement créé.");}
   reset();
  }catch(e){setMessage(e instanceof Error?e.message:"Impossible d’enregistrer l’événement.");}
  finally{setBusy(false);}
 }
 async function setPublished(e:EventRow,published:boolean){
  setBusy(true);setMessage("");const {data,error}=await supabase.from("church_events").update({published,updated_at:new Date().toISOString()}).eq("id",e.id).select().single();
  if(error){setMessage(error.message);setBusy(false);return;}setEvents(current=>current.map(item=>item.id===e.id?data as EventRow:item));setMessage(published?"Événement publié.":"Événement dépublié.");setBusy(false);
 }
 async function remove(e:EventRow){
  if(!window.confirm("Supprimer définitivement l’événement « "+e.title+" » ?"))return;
  setBusy(true);setMessage("");const {error}=await supabase.from("church_events").delete().eq("id",e.id);
  if(error){setMessage(error.message);setBusy(false);return;}setEvents(current=>current.filter(item=>item.id!==e.id));if(editing===e.id)reset();setMessage("Événement supprimé.");setBusy(false);
 }
 return <div className="wrap" style={{maxWidth:1120,margin:"0 auto",padding:"32px 20px"}}>
  <a href="/administration" style={{color:"#174b91",fontWeight:700}}>← Tableau de bord</a>
  <p className="mc-eyebrow" style={{marginTop:24}}>AGENDA DE L’ÉGLISE</p><h1 style={{fontSize:32,fontWeight:900,color:"#08245c"}}>Gestion des événements</h1>
  <p className="muted">Créez les rendez-vous MC2G, enregistrez-les en brouillon puis publiez-les dans le calendrier public.</p>
  <form className="panel" onSubmit={save} style={{padding:22,margin:"24px 0"}}>
   <h2 style={{fontSize:21,fontWeight:800}}>{editing?"Modifier l’événement":"Créer un événement"}</h2>
   <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:14}}>
    <label>Titre<input required maxLength={160} value={form.title} onChange={e=>setForm({...form,title:e.target.value})} style={field}/></label>
    <label>Catégorie<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})} style={field}><option>Culte</option><option>Conférence</option><option>Formation</option><option>Prière</option><option>Événement spécial</option></select></label>
    <label>Lieu<input maxLength={250} value={form.location} onChange={e=>setForm({...form,location:e.target.value})} placeholder="Adresse ou salle" style={field}/></label>
    <label>Date et heure de début (heure d’Abidjan)<input required type="datetime-local" value={form.starts_at} onChange={e=>setForm({...form,starts_at:e.target.value})} style={field}/></label>
    <label>Date et heure de fin (facultatif)<input type="datetime-local" value={form.ends_at} onChange={e=>setForm({...form,ends_at:e.target.value})} style={field}/></label>
    <label>URL de l’affiche (facultatif)<input type="url" value={form.image_url} onChange={e=>setForm({...form,image_url:e.target.value})} placeholder="https://…" style={field}/></label>
   </div>
   <label style={{display:"block",marginTop:14}}>Description<textarea maxLength={5000} rows={4} value={form.description} onChange={e=>setForm({...form,description:e.target.value})} style={{...field,resize:"vertical"}}/></label>
   <label style={{display:"flex",alignItems:"center",gap:9,marginTop:16}}><input type="checkbox" checked={form.published} onChange={e=>setForm({...form,published:e.target.checked})}/> Publier immédiatement dans le calendrier</label>
   <div style={{display:"flex",gap:10,flexWrap:"wrap",marginTop:18}}><button disabled={busy} className="mc-member-btn" type="submit">{busy?"Enregistrement…":editing?"Enregistrer les modifications":"Créer l’événement"}</button>{editing&&<button type="button" onClick={reset} className="mc-member-btn" style={{background:"#e8edf5",color:"#08245c"}}>Annuler</button>}</div>
   {message&&<p role="status" style={{marginTop:12,fontWeight:700}}>{message}</p>}
  </form>
  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap",marginBottom:14}}><h2 style={{fontSize:23,fontWeight:850,color:"#08245c"}}>Événements ({shown.length})</h2><select value={filter} onChange={e=>setFilter(e.target.value)} style={{...field,width:"auto",margin:0}}><option value="all">Tous</option><option value="published">Publiés</option><option value="draft">Brouillons</option></select></div>
  {shown.length===0?<p className="panel" style={{padding:20}}>Aucun événement dans cette catégorie.</p>:<div style={{display:"grid",gap:14}}>
   {shown.map(e=><article className="panel" key={e.id} style={{padding:18}}>
    <div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}><div><strong style={{fontSize:19,color:"#08245c"}}>{e.title}</strong><p className="mc-eyebrow">{e.category||"Événement spécial"}</p><p className="muted" style={{margin:"5px 0"}}>{new Intl.DateTimeFormat("fr-FR",{dateStyle:"full",timeStyle:"short",timeZone:"Africa/Abidjan"}).format(new Date(e.starts_at))}{e.location?" · "+e.location:""}</p></div><span style={{fontWeight:800,color:e.published?"#16834a":"#8a5b16"}}>{e.published?"Publié":"Brouillon"}</span></div>
    <p className="muted" style={{marginTop:8,fontWeight:700}}>{registrationCounts[e.id]||0} participant(s) inscrit(s)</p>
    {e.description&&<p style={{marginTop:8}}>{e.description}</p>}
    <button type="button" onClick={async()=>{const opening=selectedEvent!==e.id;setSelectedEvent(opening?e.id:null);setAttendees([]);if(opening){setAttendeesLoading(true);const {data,error}=await supabase.rpc("mc2g_event_registrations",{event_uuid:e.id});if(error)setMessage("Liste des participants indisponible : "+error.message);else setAttendees(data||[]);setAttendeesLoading(false);}}} className="mc-member-btn" style={{marginTop:12,background:"#edf2fb",color:"#08245c"}}>{selectedEvent===e.id?"Masquer les participants":"Voir les participants"}</button>
    {selectedEvent===e.id&&<section style={{marginTop:12,padding:14,borderRadius:10,background:"#f7f9fc"}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,flexWrap:"wrap"}}><strong>Liste des participants</strong><button type="button" disabled={attendeesLoading||attendees.length===0} onClick={()=>exportAttendees(e.title)} className="mc-member-btn" style={{margin:0,padding:"8px 12px",fontSize:12}}>Exporter en CSV</button></div>{attendeesLoading?<p className="muted">Chargement…</p>:attendees.length===0?<p className="muted">Aucune inscription pour cet événement.</p>:<ol style={{paddingLeft:20,marginTop:8}}>{attendees.map(person=><li key={person.registration_id} style={{padding:"5px 0"}}>{person.full_name} <span className="muted">· {new Intl.DateTimeFormat("fr-FR",{dateStyle:"short",timeStyle:"short",timeZone:"Africa/Abidjan"}).format(new Date(person.registered_at))}</span></li>)}</ol>}</section>}

    <div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:14}}><button type="button" onClick={()=>edit(e)} className="mc-member-btn" style={{margin:0}}>Modifier</button><button type="button" disabled={busy} onClick={()=>setPublished(e,!e.published)} className="mc-member-btn" style={{margin:0,background:"#e8edf5",color:"#08245c"}}>{e.published?"Dépublier":"Publier"}</button><button type="button" disabled={busy} onClick={()=>remove(e)} className="mc-member-btn" style={{margin:0,background:"#fff0f0",color:"#a12626"}}>Supprimer</button></div>
   </article>)}
  </div>}
 </div>;
}
const field:React.CSSProperties={display:"block",width:"100%",padding:"11px 12px",marginTop:6,border:"1px solid #d8e0ec",borderRadius:9,background:"#fff",color:"#172b4d"};
