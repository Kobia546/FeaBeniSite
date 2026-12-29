"use client";

type Assignment={id:string;function:string;status:string;started_at:string;department:{id:string;name:string}|null};
type Activity={id:string;department_id:string;title:string;description:string;starts_at:string;location:string;status:string};
type Report={id:string;activity_id:string;summary:string;status:string;participant_count:number};
const roles:Record<string,string>={leader:"Responsable",deputy:"Adjoint",secretary:"Secrétaire",member:"Membre"};
const states:Record<string,string>={draft:"Brouillon",submitted:"Soumise",approved:"Validée",published:"Publiée",completed:"Terminée",cancelled:"Annulée"};
export default function MyDepartments({assignments,activities,reports}:{assignments:Assignment[];activities:Activity[];reports:Report[]}){
 const active=assignments.filter(a=>a.status==="active");
 return <div style={{maxWidth:1100,margin:"0 auto",padding:"26px 18px 54px"}}>
  <a href="/mon-espace" style={{color:"#174b91",fontWeight:800}}>← Mon espace</a>
  <p className="mc-eyebrow" style={{marginTop:22}}>MES ENGAGEMENTS MC2G</p>
  <h1 style={{fontSize:30,fontWeight:900,color:"#08245c",margin:"6px 0"}}>Mes départements</h1>
  <p className="muted">Retrouvez vos équipes, vos responsabilités et les activités de vos départements.</p>
  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(210px,1fr))",gap:12,margin:"22px 0"}}>
   <div className="panel" style={{padding:18}}><small className="muted">Départements actifs</small><strong style={{display:"block",fontSize:30,color:"#08245c"}}>{active.length}</strong></div>
   <div className="panel" style={{padding:18}}><small className="muted">Activités accessibles</small><strong style={{display:"block",fontSize:30,color:"#08245c"}}>{activities.length}</strong></div>
   <div className="panel" style={{padding:18}}><small className="muted">Comptes rendus</small><strong style={{display:"block",fontSize:30,color:"#08245c"}}>{reports.length}</strong></div>
  </div>
  <h2 style={{fontSize:21,fontWeight:900,color:"#08245c",margin:"25px 0 12px"}}>Mes affectations</h2>
  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(245px,1fr))",gap:12}}>
   {assignments.map(a=><article key={a.id} className="panel" style={{padding:18,borderTop:"4px solid #2459b5"}}>
    <h3 style={{fontSize:18,fontWeight:900,color:"#08245c",margin:"0 0 8px"}}>{a.department?.name||"Département"}</h3>
    <p style={{margin:0,color:"#53647f"}}>{roles[a.function]||a.function}</p>
    <small style={{display:"block",marginTop:8,color:a.status==="active"?"#16834a":"#8a5b16"}}>{a.status==="active"?"Affectation active":a.status==="suspended"?"Affectation suspendue":a.status==="ended"?"Affectation terminée":"En attente"}</small>
   </article>)}
  </div>
  {!assignments.length&&<p className="panel" style={{padding:18}}>Vous n'avez pas encore d'affectation à un département. Contactez l'administration de l'église pour connaître les possibilités de service.</p>}
  <h2 style={{fontSize:21,fontWeight:900,color:"#08245c",margin:"28px 0 12px"}}>Activités de mes départements</h2>
  <div style={{display:"grid",gap:10}}>
   {activities.map(a=><article className="panel" key={a.id} style={{padding:17}}>
    <div style={{display:"flex",justifyContent:"space-between",gap:10,flexWrap:"wrap"}}><strong style={{color:"#102b5c"}}>{a.title}</strong><small style={{fontWeight:800,color:a.status==="published"?"#16834a":"#8a5b16"}}>{states[a.status]||a.status}</small></div>
    <p className="muted" style={{margin:"7px 0"}}>{new Intl.DateTimeFormat("fr-FR",{dateStyle:"full",timeStyle:"short"}).format(new Date(a.starts_at))} · {a.location||"Lieu à préciser"}</p>
    {a.description&&<p className="muted">{a.description}</p>}
   </article>)}
   {!activities.length&&<p className="panel" style={{padding:18}}>Aucune activité n'est actuellement visible pour vos départements.</p>}
  </div>
  <h2 style={{fontSize:21,fontWeight:900,color:"#08245c",margin:"28px 0 12px"}}>Mes comptes rendus</h2>
  <div style={{display:"grid",gap:10}}>{reports.map(r=><article className="panel" key={r.id} style={{padding:16}}><div style={{display:"flex",justifyContent:"space-between",gap:8}}><strong>{activities.find(a=>a.id===r.activity_id)?.title||"Activité"}</strong><b style={{fontSize:12,color:r.status==="approved"?"#16834a":"#8a5b16"}}>{r.status==="submitted"?"En attente":r.status==="approved"?"Approuvé":r.status==="returned"?"À corriger":"Brouillon"}</b></div><p className="muted">{r.summary}</p><small className="muted">{r.participant_count} participant(s)</small></article>)}{!reports.length&&<p className="panel" style={{padding:18}}>Aucun compte rendu disponible.</p>}</div>
 </div>;
}
