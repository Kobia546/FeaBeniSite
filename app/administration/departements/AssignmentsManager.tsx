"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Department = { id: string; name: string };
type Member = { id: string; full_name: string | null; phone: string | null };
type Assignment = { id: string; department_id: string; user_id: string; function: "leader"|"deputy"|"secretary"|"member"; status: "pending"|"active"|"suspended"|"ended"; started_at: string; ended_at: string|null };
type Row = Assignment & { department: Department|null; member: Member|null };

const field: React.CSSProperties = { display:"block", width:"100%", padding:"11px 12px", marginTop:6, border:"1px solid #d8e0ec", borderRadius:9, background:"#fff", color:"#172b4d" };
const roleLabels = { leader:"Responsable", deputy:"Adjoint", secretary:"Secrétaire", member:"Membre" };
const statusLabels = { pending:"En attente", active:"Actif", suspended:"Suspendu", ended:"Terminé" };

export default function DepartmentAssignmentsManager({ departments, members, initialRows }: { departments:Department[]; members:Member[]; initialRows:Row[] }) {
  const [rows,setRows] = useState(initialRows);
  const [departmentId,setDepartmentId] = useState(departments[0]?.id || "");
  const [userId,setUserId] = useState("");
  const [fn,setFn] = useState<Assignment["function"]>("member");
  const [search,setSearch] = useState("");
  const [filter,setFilter] = useState("all");
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const supabase = createClient();

  const visible = rows.filter(row => {
    const q=search.trim().toLocaleLowerCase("fr");
    const name=row.member?.full_name || "";
    const dept=row.department?.name || "";
    return (!q || (name+" "+dept).toLocaleLowerCase("fr").includes(q)) && (filter==="all" || row.status===filter);
  });

  async function add(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    const {data,error}=await supabase.from("church_department_assignments").insert({
      department_id:departmentId,user_id:userId,function:fn,status:"active",
      created_by:(await supabase.auth.getUser()).data.user?.id
    }).select("id,department_id,user_id,function,status,started_at,ended_at").single();
    if(error){setMessage(error.message);setBusy(false);return;}
    const dept=departments.find(x=>x.id===departmentId)||null;
    const member=members.find(x=>x.id===userId)||null;
    setRows(old=>[{...data as Assignment,department:dept,member},...old]);
    setUserId("");setFn("member");setMessage("Affectation enregistrée.");setBusy(false);
  }

  async function changeStatus(row:Row,status:Assignment["status"]) {
    setBusy(true);setMessage("");
    const {data,error}=await supabase.from("church_department_assignments").update({
      status,ended_at:status==="ended"?new Date().toISOString().slice(0,10):null,updated_at:new Date().toISOString()
    }).eq("id",row.id).select("id,department_id,user_id,function,status,started_at,ended_at").single();
    if(error)setMessage(error.message);
    else {setRows(old=>old.map(x=>x.id===row.id?{...x,...data as Assignment}:x));setMessage("Statut de l’affectation mis à jour.");}
    setBusy(false);
  }

  return <div style={{maxWidth:1120,margin:"0 auto",padding:"30px 20px 60px"}}>
    <a href="/administration/departements" style={{color:"#174b91",fontWeight:800}}>← Gestion des départements</a>
    <p className="mc-eyebrow" style={{marginTop:24}}>ÉQUIPES MC2G</p>
    <h1 style={{fontSize:32,fontWeight:900,color:"#08245c"}}>Responsables et affectations</h1>
    <p className="muted">Affectez un fidèle existant à un département et définissez sa fonction. Un fidèle peut servir dans plusieurs départements.</p>
    <form className="panel" onSubmit={add} style={{padding:22,margin:"22px 0",display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:14}}>
      <label>Département<select required value={departmentId} onChange={e=>setDepartmentId(e.target.value)} style={field}>{departments.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
      <label>Fidèle<select required value={userId} onChange={e=>setUserId(e.target.value)} style={field}><option value="">Choisir un membre</option>{members.map(m=><option key={m.id} value={m.id}>{m.full_name||"Nom non renseigné"}{m.phone?" · "+m.phone:""}</option>)}</select></label>
      <label>Fonction<select value={fn} onChange={e=>setFn(e.target.value as Assignment["function"])} style={field}><option value="leader">Responsable</option><option value="deputy">Adjoint</option><option value="secretary">Secrétaire</option><option value="member">Membre</option></select></label>
      <div style={{display:"flex",alignItems:"end"}}><button disabled={busy||!departmentId||!userId||!members.length} className="mc-member-btn" style={{margin:0,width:"100%"}}>{busy?"Enregistrement…":"Ajouter l’affectation"}</button></div>
      {message&&<p role="status" style={{gridColumn:"1/-1",fontWeight:700}}>{message}</p>}
    </form>
    <div className="panel" style={{padding:16,display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(210px,1fr))",gap:12}}>
      <label>Rechercher<input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Nom ou département" style={field}/></label>
      <label>Statut<select value={filter} onChange={e=>setFilter(e.target.value)} style={field}><option value="all">Tous</option><option value="active">Actif</option><option value="pending">En attente</option><option value="suspended">Suspendu</option><option value="ended">Terminé</option></select></label>
    </div>
    <h2 style={{fontSize:22,color:"#08245c",fontWeight:900,margin:"24px 0 12px"}}>Affectations ({rows.length})</h2>
    <div style={{display:"grid",gap:12}}>
      {visible.map(row=><article className="panel" key={row.id} style={{padding:18}}>
        <div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}>
          <div><h3 style={{fontSize:18,fontWeight:900,color:"#08245c",margin:0}}>{row.member?.full_name||"Membre"}</h3><p className="muted" style={{margin:"5px 0"}}>{row.department?.name||"Département"} · {roleLabels[row.function]}</p><small className="muted">Depuis le {new Intl.DateTimeFormat("fr-FR",{dateStyle:"medium"}).format(new Date(row.started_at))}</small></div>
          <strong style={{fontSize:12,color:row.status==="active"?"#16834a":"#8a5b16"}}>{statusLabels[row.status]}</strong>
        </div>
        {row.status!=="ended"&&<div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:14}}>
          {row.status!=="active"&&<button type="button" disabled={busy} onClick={()=>changeStatus(row,"active")} className="mc-member-btn" style={{margin:0}}>Activer</button>}
          {row.status!=="suspended"&&<button type="button" disabled={busy} onClick={()=>changeStatus(row,"suspended")} className="mc-member-btn" style={{margin:0,background:"#fff3df",color:"#8a4b08"}}>Suspendre</button>}
          <button type="button" disabled={busy} onClick={()=>{if(window.confirm("Terminer cette affectation ? L’historique sera conservé."))changeStatus(row,"ended")}} className="mc-member-btn" style={{margin:0,background:"#eef0f4",color:"#475467"}}>Terminer</button>
        </div>}
      </article>)}
      {!visible.length&&<p className="panel" style={{padding:20}}>Aucune affectation ne correspond à ces filtres.</p>}
    </div>
  </div>;
}
