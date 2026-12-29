"use client";

import {useMemo,useState} from "react";
import {createClient} from "@/lib/supabase/client";

type Prayer={id:string;requester_id:string|null;requester_name:string;requester_email:string|null;subject:string;message:string;confidential:boolean;status:"received"|"in_review"|"prayed"|"closed";created_at:string};
const labels:Record<Prayer["status"],string>={received:"Reçue",in_review:"En cours",prayed:"Prière effectuée",closed:"Clôturée"};
export default function PrayerManager({initialRequests}:{initialRequests:Prayer[]}){
 const [requests,setRequests]=useState(initialRequests);
 const [query,setQuery]=useState("");
 const [filter,setFilter]=useState("open");
 const [busy,setBusy]=useState<string|null>(null);
 const [message,setMessage]=useState("");
 const supabase=createClient();
 const filtered=useMemo(()=>requests.filter(r=>{
  const q=query.trim().toLocaleLowerCase("fr");
  const matches=!q||[r.requester_name,r.requester_email||"",r.subject,r.message].some(v=>v.toLocaleLowerCase("fr").includes(q));
  return matches&&(filter==="all"||(filter==="open"?r.status!=="closed":r.status===filter));
 }),[requests,query,filter]);
 async function changeStatus(item:Prayer,status:Prayer["status"]){
  setBusy(item.id);setMessage("");
  const {data,error}=await supabase.from("prayer_requests").update({status}).eq("id",item.id).select().single();
  if(error){setMessage("Modification refusée : "+error.message);setBusy(null);return;}
  setRequests(current=>current.map(r=>r.id===item.id?data as Prayer:r));
  setMessage("Statut mis à jour : "+labels[status]+".");setBusy(null);
 }
 const stats=[
  {label:"À traiter",value:requests.filter(r=>r.status==="received").length,color:"#a15c08"},
  {label:"En cours",value:requests.filter(r=>r.status==="in_review").length,color:"#2459b5"},
  {label:"Prière effectuée",value:requests.filter(r=>r.status==="prayed").length,color:"#16834a"},
  {label:"Clôturées",value:requests.filter(r=>r.status==="closed").length,color:"#667085"},
 ];
 return <div className="wrap" style={{maxWidth:1120,margin:"0 auto",padding:"32px 20px"}}>
  <a href="/administration" style={{color:"#174b91",fontWeight:700}}>← Tableau de bord</a>
  <p className="mc-eyebrow" style={{marginTop:24}}>ACCOMPAGNEMENT SPIRITUEL</p>
  <h1 style={{fontSize:32,fontWeight:900,color:"#08245c"}}>Demandes de prière</h1>
  <p className="muted">Espace confidentiel réservé à l’administration et à l’équipe d’intercession. Les demandes confidentielles ne sont pas affichées publiquement.</p>
  <section aria-label="Synthèse des demandes" style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:10,margin:"22px 0"}}>
   {stats.map(stat=><article key={stat.label} className="panel" style={{padding:16}}><span style={{display:"block",fontSize:12,fontWeight:750,color:"#687791"}}>{stat.label}</span><strong style={{display:"block",fontSize:28,color:stat.color,marginTop:5}}>{stat.value}</strong></article>)}
  </section>
  <div className="panel" style={{padding:18,margin:"22px 0",display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12}}>
   <label>Rechercher<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Nom, sujet, e-mail, contenu…" style={field}/></label>
   <label>Filtrer<select value={filter} onChange={e=>setFilter(e.target.value)} style={field}><option value="open">À traiter</option><option value="all">Toutes les demandes</option><option value="received">Reçues</option><option value="in_review">En cours</option><option value="prayed">Prière effectuée</option><option value="closed">Clôturées</option></select></label>
  </div>
  <div style={{display:"flex",gap:18,flexWrap:"wrap",margin:"12px 0 18px"}}><strong>{filtered.length} résultat(s)</strong><span className="muted">{requests.length} demande(s) au total</span></div>
  {message&&<p role="status" className="panel" style={{padding:12}}>{message}</p>}
  {filtered.length===0?<p className="panel" style={{padding:20}}>Aucune demande dans cette catégorie.</p>:<div style={{display:"grid",gap:14}}>
   {filtered.map(item=><article className="panel" key={item.id} style={{padding:18}}>
    <div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}>
     <div><h2 style={{fontSize:19,fontWeight:850,color:"#08245c",margin:0}}>{item.subject}</h2><p className="muted" style={{margin:"5px 0"}}>{item.requester_name}{item.requester_email?" · "+item.requester_email:""} · {new Intl.DateTimeFormat("fr-FR",{dateStyle:"medium",timeStyle:"short",timeZone:"Africa/Abidjan"}).format(new Date(item.created_at))}</p></div>
     <span style={{fontWeight:800,color:item.status==="closed"?"#667085":item.status==="prayed"?"#16834a":"#9a5b0b"}}>{labels[item.status]}</span>
    </div>
    {item.confidential&&<p style={{fontSize:12,fontWeight:800,color:"#9a3412",margin:"8px 0"}}>🔒 Demande confidentielle</p>}
    <p style={{whiteSpace:"pre-wrap",lineHeight:1.65,marginTop:10}}>{item.message}</p>
    <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap",marginTop:14}}>
     <label style={{fontWeight:700,fontSize:13}}>Mettre à jour le suivi<select disabled={busy===item.id} value={item.status} onChange={e=>changeStatus(item,e.target.value as Prayer["status"])} style={{...field,width:"auto",margin:"5px 0 0"}}><option value="received">Reçue</option><option value="in_review">En cours de traitement</option><option value="prayed">Prière effectuée</option><option value="closed">Clôturée</option></select></label>
     {busy===item.id&&<span className="muted">Enregistrement…</span>}
    </div>
   </article>)}
  </div>}
 </div>;
}
const field:React.CSSProperties={display:"block",width:"100%",padding:"11px 12px",marginTop:6,border:"1px solid #d8e0ec",borderRadius:9,background:"#fff",color:"#172b4d"};
