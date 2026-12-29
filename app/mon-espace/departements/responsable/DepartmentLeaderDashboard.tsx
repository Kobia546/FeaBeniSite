"use client";

import React, { useState } from "react";

type Department={id:string;name:string;description:string};
type Assignment={id:string;function:string;status:string;department_id:string;department:Department|null};
type TeamMember={id:string;department_id:string;user_id:string;function:string;status:string;started_at:string;profile:{id:string;full_name:string|null;phone:string|null}|null};
type Activity={id:string;department_id:string;title:string;description:string;starts_at:string;location:string;status:string};
type Report={id:string;activity_id:string;summary:string;status:string;participant_count:number};
const roleNames:Record<string,string>={leader:"Responsable",deputy:"Adjoint",secretary:"Secrétaire",member:"Membre"};
const statusNames:Record<string,string>={active:"Actif",suspended:"Suspendu",pending:"En attente",ended:"Terminé",draft:"Brouillon",submitted:"Soumis",approved:"Approuvé",published:"Publié",completed:"Terminé",cancelled:"Annulé"};
export default function DepartmentLeaderDashboard({assignments,activities,members,reports}:{assignments:Assignment[];activities:Activity[];members:TeamMember[];reports:Report[]}){
 const [selected,setSelected]=useState(assignments[0]?.department_id||"");
 const current=assignments.find(a=>a.department_id===selected);
 const team=members.filter(m=>m.department_id===selected);
 const events=activities.filter(a=>a.department_id===selected);
 const eventIds=new Set(events.map(a=>a.id));
 const deptReports=reports.filter(r=>eventIds.has(r.activity_id));
 const active=team.filter(m=>m.status==="active").length;
 return <main style={{maxWidth:1120,margin:"0 auto",padding:"30px 18px 60px"}}>
  <a href="/mon-espace/departements" style={{color:"#174b91",fontWeight:800}}>← Mes départements</a>
  <p className="mc-eyebrow" style={{marginTop:22}}>ESPACE DE PILOTAGE MC2G</p>
  <h1 style={{fontSize:30,fontWeight:900,color:"#08245c",margin:"6px 0"}}>Responsable de département</h1>
  <p className="muted">Vue de suivi limitée aux départements dans lesquels votre affectation de responsable ou d'adjoint est active.</p>
  {assignments.length>1&&<label style={{display:"block",maxWidth:440,margin:"20px 0"}}>Département<select value={selected} onChange={e=>setSelected(e.target.value)} style={{display:"block",width:"100%",padding:12,marginTop:6,border:"1px solid #d8e0ec",borderRadius:9,background:"#fff"}}>{assignments.map(a=><option key={a.id} value={a.department_id}>{a.department?.name||"Département"}</option>)}</select></label>}
  {current&&<section className="panel" style={{padding:20,marginTop:20,borderTop:"4px solid #2459b5"}}><h2 style={{fontSize:23,fontWeight:900,color:"#08245c",margin:0}}>{current.department?.name}</h2><p className="muted">{current.department?.description||"Pilotage de votre équipe départementale."}</p><b style={{color:"#2459b5"}}>{roleNames[current.function]||current.function}</b></section>}
  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(175px,1fr))",gap:12,margin:"18px 0 28px"}}>
   <div className="panel" style={{padding:17}}><small className="muted">Membres actifs</small><strong style={{display:"block",fontSize:30,color:"#08245c"}}>{active}</strong></div>
   <div className="panel" style={{padding:17}}><small className="muted">Effectif suivi</small><strong style={{display:"block",fontSize:30,color:"#08245c"}}>{team.length}</strong></div>
   <div className="panel" style={{padding:17}}><small className="muted">Activités</small><strong style={{display:"block",fontSize:30,color:"#08245c"}}>{events.length}</strong></div>
   <div className="panel" style={{padding:17}}><small className="muted">Rapports soumis</small><strong style={{display:"block",fontSize:30,color:"#08245c"}}>{deptReports.length}</strong></div>
  </div>
  <section><h2 style={{fontSize:21,fontWeight:900,color:"#08245c",marginBottom:12}}>Mon équipe</h2><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(230px,1fr))",gap:11}}>
   {team.map(m=><article key={m.id} className="panel" style={{padding:15}}><strong style={{color:"#102b5c"}}>{m.profile?.full_name||"Membre"}</strong><p className="muted" style={{margin:"5px 0"}}>{roleNames[m.function]||m.function}</p><small style={{color:m.status==="active"?"#16834a":"#8a5b16"}}>{statusNames[m.status]||m.status}</small>{m.profile?.phone&&<small style={{display:"block",marginTop:5,color:"#718099"}}>{m.profile.phone}</small>}</article>)}
   {!team.length&&<p className="panel" style={{padding:16}}>Aucun membre affecté pour le moment.</p>}
  </div></section>
  <section style={{marginTop:28}}><h2 style={{fontSize:21,fontWeight:900,color:"#08245c",marginBottom:12}}>Activités du département</h2><div style={{display:"grid",gap:10}}>
   {events.map(a=><article className="panel" key={a.id} style={{padding:17}}><div style={{display:"flex",justifyContent:"space-between",gap:10,flexWrap:"wrap"}}><strong style={{color:"#102b5c"}}>{a.title}</strong><b style={{fontSize:12,color:a.status==="published"?"#16834a":"#8a5b16"}}>{statusNames[a.status]||a.status}</b></div><p className="muted" style={{margin:"7px 0"}}>{new Intl.DateTimeFormat("fr-FR",{dateStyle:"medium",timeStyle:"short"}).format(new Date(a.starts_at))} · {a.location||"Lieu à préciser"}</p>{a.description&&<p className="muted">{a.description}</p>}</article>)}
   {!events.length&&<p className="panel" style={{padding:16}}>Aucune activité programmée.</p>}
  </div></section>
  <section style={{marginTop:28}}><h2 style={{fontSize:21,fontWeight:900,color:"#08245c",marginBottom:12}}>Comptes rendus</h2><div style={{display:"grid",gap:10}}>
   {deptReports.map(r=><article className="panel" key={r.id} style={{padding:16}}><div style={{display:"flex",justifyContent:"space-between",gap:8,flexWrap:"wrap"}}><strong>{events.find(a=>a.id===r.activity_id)?.title||"Activité"}</strong><b style={{fontSize:12}}>{statusNames[r.status]||r.status}</b></div><p className="muted">{r.summary}</p><small className="muted">{r.participant_count} participant(s)</small></article>)}
   {!deptReports.length&&<p className="panel" style={{padding:16}}>Aucun compte rendu enregistré.</p>}
  </div></section>
 </main>;
}
