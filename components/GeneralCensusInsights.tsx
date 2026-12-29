"use client";
import {useEffect,useMemo,useState} from "react";
type Person={id:string;category:string};
type Attendance={id:string;person_id:string;attendance_reason:string;created_at:string};
const reasonLabels:Record<string,string>={culte:"Culte",programme:"Programme",formation:"Formation",seminaire:"Séminaire",rendez_vous_prophete:"Rendez-vous Prophète"};
const categoryLabels:Record<string,string>={member:"Membres",visitor:"Visiteurs",passing:"De passage"};
export default function GeneralCensusInsights({people,attendances}:{people:Person[];attendances:Attendance[]}){
 const [period,setPeriod]=useState("30");
 const [from,setFrom]=useState("");const [to,setTo]=useState("");
 const [now,setNow]=useState(0);
 useEffect(()=>{setNow(Date.now());},[]);
 const cutoff=period==="custom"?(from?new Date(from+"T00:00:00").getTime():0):period==="all"?0:now-Number(period)*86400000;
 const end=period==="custom"?(to?new Date(to+"T23:59:59").getTime():now):now;
 const selected=useMemo(()=>attendances.filter(a=>{const t=new Date(a.created_at).getTime();return t>=cutoff&&t<=end;}),[attendances,cutoff,end]);
 const cats=useMemo(()=>Object.entries(categoryLabels).map(([key,label])=>({label,value:people.filter(p=>p.category===key).length})),[people]);
 const reasons=useMemo(()=>Object.entries(reasonLabels).map(([key,label])=>({label,value:selected.filter(a=>a.attendance_reason===key).length})),[selected]);
 const active=new Set(selected.map(a=>a.person_id));
 const visitors=people.filter(p=>p.category==="visitor");
 const firstVisitIds=new Set<string>();
 for(const a of attendances){if(new Date(a.created_at).getTime()>=cutoff&&new Date(a.created_at).getTime()<=end){const earlier=attendances.some(x=>x.person_id===a.person_id&&new Date(x.created_at)<new Date(a.created_at));if(!earlier)firstVisitIds.add(a.person_id);}}
 const newVisitors=visitors.filter(p=>firstVisitIds.has(p.id)).length;
 const returningVisitors=visitors.filter(p=>attendances.filter(a=>a.person_id===p.id&&new Date(a.created_at).getTime()<=end).length>1).length;
 const card:React.CSSProperties={background:"#fff",border:"1px solid #e3ebe5",borderRadius:15,padding:16};
 const bar=(v:number,t:number)=>({width:t?Math.max(2,v/t*100)+"%":"0%"});
 if(!now)return <section aria-live="polite" style={{marginTop:18,background:"#fff",border:"1px solid #e3ebe5",borderRadius:15,padding:18,color:"#718075"}}>Initialisation du tableau de bord statistique…</section>;
 return <section style={{marginTop:18,display:"grid",gap:14}}>
 <div style={{...card,display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap"}}><div><h2 style={{margin:"0 0 5px",color:"#183b2a"}}>Tableau de bord statistique</h2><p style={{margin:0,color:"#718075",fontSize:12}}>Personnes uniques, passages et nouveaux visiteurs selon la période.</p></div><select aria-label="Période des statistiques" value={period} onChange={e=>setPeriod(e.target.value)} style={{padding:11,border:"1px solid #d8e5da",borderRadius:10}}><option value="7">7 derniers jours</option><option value="30">30 derniers jours</option><option value="90">90 derniers jours</option><option value="all">Tout l’historique chargé</option><option value="custom">Période personnalisée</option></select>{period==="custom"&&<div style={{display:"flex",gap:8,flexWrap:"wrap"}}><label>Du <input type="date" value={from} onChange={e=>setFrom(e.target.value)}/></label><label>Au <input type="date" value={to} onChange={e=>setTo(e.target.value)}/></label></div>}</div>
 <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(145px,1fr))",gap:10}}>
 <article style={card}><span style={{fontSize:12,color:"#65776b"}}>Passages sur la période</span><strong style={{display:"block",fontSize:29,color:"#126b3b",marginTop:7}}>{selected.length}</strong></article>
 <article style={card}><span style={{fontSize:12,color:"#65776b"}}>Personnes actives uniques</span><strong style={{display:"block",fontSize:29,color:"#126b3b",marginTop:7}}>{active.size}</strong></article>
 <article style={card}><span style={{fontSize:12,color:"#65776b"}}>Nouveaux visiteurs</span><strong style={{display:"block",fontSize:29,color:"#126b3b",marginTop:7}}>{newVisitors}</strong></article>
 <article style={card}><span style={{fontSize:12,color:"#65776b"}}>Visiteurs revenus</span><strong style={{display:"block",fontSize:29,color:"#126b3b",marginTop:7}}>{returningVisitors}</strong></article>
 <article style={card}><span style={{fontSize:12,color:"#65776b"}}>Fréquence moyenne</span><strong style={{display:"block",fontSize:29,color:"#126b3b",marginTop:7}}>{active.size?(selected.length/active.size).toFixed(1):"0"}</strong><small style={{color:"#718075"}}>passages / personne active</small></article>
 {cats.map(x=><article key={x.label} style={card}><span style={{fontSize:12,color:"#65776b"}}>{x.label} · personnes</span><strong style={{display:"block",fontSize:29,color:"#126b3b",marginTop:7}}>{x.value}</strong></article>)}
 </div><div style={{...card,display:"grid",gap:13}}><h3 style={{margin:0,color:"#183b2a"}}>Motifs des passages sur la période</h3>{reasons.map(x=><div key={x.label} style={{display:"grid",gridTemplateColumns:"minmax(130px,190px) 1fr 35px",gap:10,alignItems:"center",fontSize:12}}><span style={{color:"#40594a"}}>{x.label}</span><div style={{height:10,background:"#edf3ee",borderRadius:20,overflow:"hidden"}}><div style={{height:"100%",background:"#16834a",borderRadius:20,...bar(x.value,selected.length)}}/></div><strong style={{textAlign:"right",color:"#183b2a"}}>{x.value}</strong></div>)}</div></section>;
}