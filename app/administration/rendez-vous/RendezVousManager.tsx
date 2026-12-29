"use client";
import {useMemo,useState} from "react";
import {createClient} from "@/lib/supabase/client";
type Request={id:string;full_name:string;phone:string;email:string|null;request_type:string;appointment_date:string|null;appointment_time:string|null;message:string;appointment_status:"new"|"accepted"|"declined"|"completed";internal_notes:string|null;created_at:string;status:string};
type Day={id:string;appointment_date:string;is_open:boolean;max_people:number;note:string|null};
const statusLabel:Record<Request["appointment_status"],string>={new:"À traiter",accepted:"Accepté",declined:"Refusé",completed:"Terminé"};
const dateLabel=(s:string|null)=>s?new Date(s+"T12:00:00").toLocaleDateString("fr-FR",{dateStyle:"long"}):"Date non précisée";
const field:React.CSSProperties={display:"block",width:"100%",padding:"10px 11px",marginTop:6,border:"1px solid #d8e0ec",borderRadius:9,background:"#fff",color:"#172b4d"};
export default function RendezVousManager({initialRequests,initialDays}:{initialRequests:Request[];initialDays:Day[]}){
 const supabase=createClient();const [requests,setRequests]=useState(initialRequests);const [days,setDays]=useState(initialDays);
 const [date,setDate]=useState("");const [capacity,setCapacity]=useState("1");const [note,setNote]=useState("");const [open,setOpen]=useState(true);
 const [filter,setFilter]=useState("open");const [query,setQuery]=useState("");const [busy,setBusy]=useState<string|null>(null);const [feedback,setFeedback]=useState("");
 const activeCount=(date:string)=>requests.filter(r=>r.appointment_date===date&&(r.appointment_status==="new"||r.appointment_status==="accepted")).length;
 const filtered=useMemo(()=>requests.filter(r=>{const q=query.trim().toLocaleLowerCase("fr");const match=!q||[r.full_name,r.phone,r.email||"",r.message].some(x=>x.toLocaleLowerCase("fr").includes(q));return match&&(filter==="all"||(filter==="open"?r.appointment_status==="new"||r.appointment_status==="accepted":r.appointment_status===filter));}),[requests,query,filter]);
 async function saveDay(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setBusy("day");setFeedback("");const payload={appointment_date:date,is_open:open,max_people:Math.max(1,Math.min(500,Number(capacity)||1)),note:note.trim()||null};const {data,error}=await supabase.from("prophet_appointment_days").upsert(payload,{onConflict:"appointment_date"}).select("id,appointment_date,is_open,max_people,note").single();if(error){setFeedback("Enregistrement impossible : "+error.message);setBusy(null);return;}setDays(cur=>[...cur.filter(d=>d.appointment_date!==data.appointment_date),data].sort((a,b)=>a.appointment_date.localeCompare(b.appointment_date)));setFeedback(open?"Date ouverte et capacité enregistrée.":"Date bloquée : aucune nouvelle réservation ne pourra être prise.");setDate("");setNote("");setBusy(null);}
 async function updateRequest(item:Request,status:Request["appointment_status"],notes:string){setBusy(item.id);setFeedback("");const nextStatus=status==="accepted"?"scheduled":status==="new"?"new":"closed";const {data,error}=await supabase.from("church_pastoral_requests").update({appointment_status:status,status:nextStatus,internal_notes:notes.trim()||null,updated_at:new Date().toISOString()}).eq("id",item.id).select("id,full_name,phone,email,request_type,appointment_date,appointment_time,message,appointment_status,internal_notes,created_at,status").single();if(error){setFeedback("Mise à jour refusée : "+error.message);setBusy(null);return;}setRequests(cur=>cur.map(r=>r.id===item.id?data as Request:r));setFeedback("Le rendez-vous a été mis à jour.");setBusy(null);}
 const stats=[{label:"Total reçu",value:requests.length},{label:"À traiter",value:requests.filter(r=>r.appointment_status==="new").length},{label:"Acceptés",value:requests.filter(r=>r.appointment_status==="accepted").length},{label:"Terminés",value:requests.filter(r=>r.appointment_status==="completed").length}];
 return <main style={{maxWidth:1180,margin:"0 auto",padding:"30px 18px 60px",color:"#102b5c"}}>
  <a href="/administration" style={{color:"#174b91",fontWeight:800}}>← Tableau de bord</a>
  <p style={{color:"#b17a08",fontSize:10,fontWeight:900,letterSpacing:2,margin:"24px 0 7px"}}>ACCUEIL PASTORAL</p><h1 style={{fontSize:32,fontWeight:950,margin:0}}>Gestion des rendez-vous</h1><p style={{color:"#687791",lineHeight:1.65}}>Consultez les demandes reçues, suivez leur traitement et contrôlez les jours de réception ainsi que le nombre de places disponibles.</p>
  <section style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(145px,1fr))",gap:10,margin:"22px 0"}}>{stats.map(s=><article key={s.label} style={{background:"#fff",border:"1px solid #e5eaf3",borderRadius:14,padding:16}}><span style={{fontSize:12,color:"#687791",fontWeight:700}}>{s.label}</span><strong style={{display:"block",fontSize:30,marginTop:5}}>{s.value}</strong></article>)}</section>
  {feedback&&<p role="status" style={{padding:12,borderRadius:10,background:"#edf5ff",color:"#174b91"}}>{feedback}</p>}
  <section style={{background:"#fff",border:"1px solid #e5eaf3",borderRadius:16,padding:20,marginTop:22}}>
   <p style={{color:"#b17a08",fontSize:10,fontWeight:900,letterSpacing:1.5,margin:"0 0 6px"}}>CALENDRIER ET CAPACITÉ</p><h2 style={{fontSize:21,margin:"0 0 15px"}}>Ouvrir ou bloquer une date</h2>
   <form onSubmit={saveDay} style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:12,alignItems:"end"}}>
    <label style={{fontSize:12,fontWeight:750}}>Date<input type="date" required value={date} onChange={e=>setDate(e.target.value)} style={field}/></label>
    <label style={{fontSize:12,fontWeight:750}}>Nombre maximum de rendez-vous<input type="number" min="1" max="500" required value={capacity} onChange={e=>setCapacity(e.target.value)} style={field}/></label>
    <label style={{fontSize:12,fontWeight:750}}>Note interne<input value={note} onChange={e=>setNote(e.target.value)} maxLength={300} placeholder="Ex. : réception exceptionnelle" style={field}/></label>
    <label style={{display:"flex",gap:8,alignItems:"center",fontSize:13,fontWeight:750,padding:"12px 0"}}><input type="checkbox" checked={open} onChange={e=>setOpen(e.target.checked)}/> Réception ouverte</label>
    <button disabled={busy==="day"} style={{border:0,borderRadius:10,padding:12,background:"#0c3477",color:"#fff",fontWeight:850}}>{busy==="day"?"Enregistrement…":"Enregistrer la date"}</button>
   </form>
   <p style={{fontSize:12,color:"#687791",margin:"12px 0 0"}}>Décochez « Réception ouverte » pour bloquer la journée. Une date dont le quota est atteint sera automatiquement indisponible dans le calendrier public.</p>
   <div style={{display:"grid",gap:8,marginTop:18}}>
    {days.map(d=>{const booked=activeCount(d.appointment_date);const full=booked>=d.max_people;return <article key={d.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap",padding:12,border:"1px solid #e8edf5",borderRadius:11,background:"#fbfcfe"}}>
     <div><strong>{dateLabel(d.appointment_date)}</strong><p style={{fontSize:12,color:"#687791",margin:"4px 0 0"}}>{d.note||"Aucune note"} · {booked}/{d.max_people} réservation(s)</p></div>
     <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}><span style={{fontSize:11,fontWeight:850,color:!d.is_open?"#a33":full?"#9a6500":"#187344"}}>{!d.is_open?"Bloquée":full?"Quota atteint":"Ouverte"}</span><button type="button" disabled={busy===d.id} onClick={async()=>{setBusy(d.id);const {error}=await supabase.from("prophet_appointment_days").update({is_open:!d.is_open,updated_at:new Date().toISOString()}).eq("id",d.id);if(error)setFeedback("Modification impossible : "+error.message);else setDays(cur=>cur.map(x=>x.id===d.id?{...x,is_open:!x.is_open}:x));setBusy(null)}} style={{border:"1px solid #d6dfed",borderRadius:8,padding:"7px 10px",background:"#fff",color:"#174b91",fontWeight:750}}>{d.is_open?"Bloquer":"Rouvrir"}</button></div>
    </article>})}
    {!days.length&&<p style={{fontSize:13,color:"#687791"}}>Aucune date configurée pour le moment.</p>}
   </div>
  </section>
  <section style={{marginTop:30}}>
   <p style={{color:"#b17a08",fontSize:10,fontWeight:900,letterSpacing:1.5,margin:"0 0 6px"}}>DEMANDES REÇUES</p><h2 style={{fontSize:22,margin:"0 0 15px"}}>Suivi des rendez-vous</h2>
   <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(210px,1fr))",gap:10,background:"#fff",border:"1px solid #e5eaf3",borderRadius:14,padding:15}}>
    <label style={{fontSize:12,fontWeight:750}}>Rechercher<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Nom, téléphone, motif…" style={field}/></label>
    <label style={{fontSize:12,fontWeight:750}}>Filtrer<select value={filter} onChange={e=>setFilter(e.target.value)} style={field}><option value="open">À traiter et acceptés</option><option value="all">Toutes les demandes</option><option value="new">À traiter</option><option value="accepted">Acceptés</option><option value="declined">Refusés</option><option value="completed">Terminés</option></select></label>
   </div>
   <p style={{fontSize:12,color:"#687791",margin:"14px 0"}}>{filtered.length} demande(s) affichée(s) sur {requests.length}.</p>
   <div style={{display:"grid",gap:12}}>
    {filtered.map(item=><RequestCard key={item.id} item={item} busy={busy===item.id} onSave={updateRequest}/>)}
    {!filtered.length&&<p style={{background:"#fff",padding:18,borderRadius:12,border:"1px solid #e5eaf3",color:"#687791"}}>Aucune demande dans cette catégorie.</p>}
   </div>
  </section>
 </main>;
}
function RequestCard({item,busy,onSave}:{item:Request;busy:boolean;onSave:(item:Request,status:Request["appointment_status"],notes:string)=>void}){
 const [status,setStatus]=useState<Request["appointment_status"]>(item.appointment_status);const [notes,setNotes]=useState(item.internal_notes||"");
 return <article style={{background:"#fff",border:"1px solid #e5eaf3",borderRadius:15,padding:18}}>
  <div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}><div><h3 style={{fontSize:18,fontWeight:900,margin:0}}>{item.full_name}</h3><p style={{fontSize:12,color:"#687791",margin:"5px 0"}}>{item.phone}{item.email?" · "+item.email:""}</p></div><span style={{fontSize:12,fontWeight:850,color:item.appointment_status==="accepted"?"#187344":item.appointment_status==="declined"?"#a33":"#9a6500"}}>{statusLabel[item.appointment_status]}</span></div>
  <p style={{fontSize:13,margin:"12px 0 5px"}}><strong>Date demandée :</strong> {dateLabel(item.appointment_date)}</p>
  {item.appointment_time&&<p style={{fontSize:13,margin:"5px 0"}}><strong>Heure réservée :</strong> {item.appointment_time.slice(0,5)} (45 minutes)</p>}
  {item.message&&<p style={{fontSize:13,lineHeight:1.6,whiteSpace:"pre-wrap",margin:"10px 0"}}><strong>Motif :</strong> {item.message}</p>}
  <p style={{fontSize:11,color:"#8994a6",margin:"7px 0 13px"}}>Reçu le {new Date(item.created_at).toLocaleString("fr-FR",{dateStyle:"medium",timeStyle:"short",timeZone:"Africa/Abidjan"})}</p>
  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:10,alignItems:"end",borderTop:"1px solid #edf0f6",paddingTop:13}}>
   <label style={{fontSize:12,fontWeight:750}}>Statut<select value={status} onChange={e=>setStatus(e.target.value as Request["appointment_status"])} style={field}><option value="new">À traiter</option><option value="accepted">Accepter le rendez-vous</option><option value="declined">Refuser</option><option value="completed">Terminé</option></select></label>
   <label style={{fontSize:12,fontWeight:750}}>Notes internes<textarea rows={2} value={notes} onChange={e=>setNotes(e.target.value)} maxLength={3000} style={field} placeholder="Notes réservées à l’administration"/></label>
   <button type="button" disabled={busy} onClick={()=>onSave(item,status,notes)} style={{border:0,borderRadius:9,padding:11,background:"#0c3477",color:"#fff",fontWeight:850}}>{busy?"Enregistrement…":"Enregistrer le suivi"}</button>
  </div>
 </article>;
}
