"use client";

import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Member = { id:string; full_name:string|null; phone:string|null; role:string; created_at:string; gender:string|null; nationality:string|null; profession:string|null; address:string|null; photo_url:string|null; department:string|null };
type Card = { id:string; user_id:string; card_number:string; status:"active"|"suspended"|"replaced"; issued_at:string; renewed_at:string|null; replaced_at:string|null; baptism_status:"not_baptized"|"in_preparation"|"baptized"; baptized_at:string|null };
type Row = { member:Member; card:Card|null };

export default function MembersManager({ initialRows }: { initialRows:Row[] }) {
  const [rows,setRows]=useState(initialRows);
  const [search,setSearch]=useState("");
  const [statusFilter,setStatusFilter]=useState("all");
  const [busy,setBusy]=useState<string|null>(null);
  const [message,setMessage]=useState("");
  const supabase=createClient();
  const filtered=useMemo(()=>rows.filter(({member,card})=>{
    const q=search.trim().toLocaleLowerCase("fr");
    const matches=!q || [member.full_name||"",member.phone||"",card?.card_number||""].some(v=>v.toLocaleLowerCase("fr").includes(q));
    return matches && (statusFilter==="all" || card?.status===statusFilter);
  }),[rows,search,statusFilter]);

  async function updateCard(row:Row,status:Card["status"]) {
    if(!row.card) return;
    setBusy(row.member.id);setMessage("");
    const updates:Partial<Card>={status};
    if(status==="replaced") updates.replaced_at=new Date().toISOString();
    const {data,error}=await supabase.from("membership_cards").update(updates).eq("id",row.card.id).select().single();
    if(error){setMessage("Mise à jour refusée : "+error.message);setBusy(null);return;}
    setRows(current=>current.map(item=>item.member.id===row.member.id?{...item,card:data as Card}:item));
    setMessage("Carte mise à jour pour "+(row.member.full_name||row.card.card_number)+".");
    setBusy(null);
  }

  async function renewCard(row:Row) {
    if(!row.card)return;
    setBusy(row.member.id);setMessage("");
    const {data,error}=await supabase.from("membership_cards").update({status:"active",renewed_at:new Date().toISOString()}).eq("id",row.card.id).select().single();
    if(error){setMessage("Renouvellement refusé : "+error.message);setBusy(null);return;}
    setRows(current=>current.map(item=>item.member.id===row.member.id?{...item,card:data as Card}:item));
    setMessage("Carte renouvelée pour "+(row.member.full_name||row.card.card_number)+".");setBusy(null);
  }

  return <div className="wrap" style={{maxWidth:1180,margin:"0 auto",padding:"32px 20px"}}>
    <a href="/administration" style={{color:"#174b91",fontWeight:700}}>← Tableau de bord</a>
    <p className="mc-eyebrow" style={{marginTop:24}}>COMMUNAUTÉ MC2G</p>
    <h1 style={{fontSize:32,fontWeight:900,color:"#08245c"}}>Membres et cartes</h1>
    <p className="muted">Consultez les membres et gérez le statut de leurs cartes permanentes.</p>
    <div className="panel" style={{padding:18,margin:"22px 0",display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12}}>
      <label>Rechercher un membre ou une carte<input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Nom, téléphone, MC2G-000001…" style={inputStyle}/></label>
      <label>Filtrer par statut<select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)} style={inputStyle}><option value="all">Tous les statuts</option><option value="active">Active</option><option value="suspended">Suspendue</option><option value="replaced">Remplacée</option></select></label>
    </div>
    <div style={{display:"flex",gap:18,flexWrap:"wrap",margin:"12px 0 18px"}}>
      <strong>{rows.length} membre(s)</strong><span className="muted">{rows.filter(r=>r.card?.status==="active").length} carte(s) active(s)</span><span className="muted">{rows.filter(r=>r.card?.status==="suspended").length} suspendue(s)</span>
    </div>
    {message&&<p role="status" className="panel" style={{padding:12}}>{message}</p>}
    {filtered.length===0?<p className="panel" style={{padding:20}}>Aucun membre ne correspond à cette recherche.</p>:<div style={{display:"grid",gap:14}}>
      {filtered.map(row=><article className="panel" key={row.member.id} style={{padding:18}}>
        <div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap",alignItems:"start"}}>
          <div style={{display:"flex",alignItems:"center",gap:12}}>{row.member.photo_url?<img src={row.member.photo_url} alt="" style={{width:58,height:70,objectFit:"cover",borderRadius:8,border:"2px solid #0b4b91"}}/>:<div style={{width:58,height:70,borderRadius:8,background:"#e8eef7",display:"grid",placeItems:"center",color:"#174b91"}}>Photo</div>}<div><h2 style={{fontSize:19,fontWeight:850,color:"#08245c",margin:0}}>{row.member.full_name||"Nom non renseigné"}</h2><p className="muted" style={{margin:"5px 0"}}>{row.member.phone||"Téléphone non renseigné"} · Rôle : {row.member.role}</p><p className="muted" style={{margin:"4px 0"}}>Sexe : {row.member.gender||"—"} · Nationalité : {row.member.nationality||"—"} · Profession : {row.member.profession||"—"}</p><p className="muted" style={{margin:"4px 0"}}>Adresse : {row.member.address||"—"} · Département : {row.member.department||"—"}</p><p className="muted" style={{margin:"4px 0"}}>Inscription : {new Intl.DateTimeFormat("fr-FR",{dateStyle:"medium"}).format(new Date(row.member.created_at))}</p></div></div>
          {row.card?<span style={{fontWeight:800,color:row.card.status==="active"?"#16834a":row.card.status==="suspended"?"#a15b12":"#667085"}}>{row.card.status==="active"?"Carte active":row.card.status==="suspended"?"Carte suspendue":"Carte remplacée"}</span>:<span style={{color:"#a15b12"}}>Carte non attribuée</span>}
        </div>
        {row.card&&<div style={{marginTop:12,padding:14,borderRadius:12,background:"#f2f5fa"}}>
          <strong style={{fontSize:20,letterSpacing:1,color:"#08245c"}}>{row.card.card_number}</strong>
          <p className="muted" style={{margin:"5px 0"}}>Émise le {new Intl.DateTimeFormat("fr-FR",{dateStyle:"medium"}).format(new Date(row.card.issued_at))}{row.card.renewed_at?" · Renouvelée le "+new Intl.DateTimeFormat("fr-FR",{dateStyle:"medium"}).format(new Date(row.card.renewed_at)):""}</p><p style={{margin:"7px 0 0",fontWeight:850,color:row.card.baptism_status==="baptized"?"#087443":"#64748b"}}>Baptême : {row.card.baptism_status==="baptized"?"Baptisé":row.card.baptism_status==="in_preparation"?"En préparation":"Non baptisé"}{row.card.baptized_at?" · "+new Intl.DateTimeFormat("fr-FR",{dateStyle:"medium"}).format(new Date(row.card.baptized_at)):""}</p><p style={{margin:"7px 0 0",fontWeight:850,color:row.card.baptism_status==="baptized"?"#087443":"#64748b"}}>Baptême : {row.card.baptism_status==="baptized"?"Baptisé":row.card.baptism_status==="in_preparation"?"En préparation":"Non baptisé"}{row.card.baptized_at?" · "+new Intl.DateTimeFormat("fr-FR",{dateStyle:"medium"}).format(new Date(row.card.baptized_at)):""}</p>
        </div>}
        {row.card&&<div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:14}}>
          <button type="button" disabled={busy===row.member.id||row.card.status==="active"} onClick={()=>renewCard(row)} className="mc-member-btn" style={{margin:0}}>Renouveler / activer</button>
          <button type="button" disabled={busy===row.member.id||row.card.status==="suspended"} onClick={()=>updateCard(row,"suspended")} className="mc-member-btn" style={{margin:0,background:"#fff3df",color:"#8a4b08"}}>Suspendre</button>
          <button type="button" disabled={busy===row.member.id||row.card.status==="replaced"} onClick={()=>{if(window.confirm("Marquer cette carte comme remplacée ? Le numéro historique sera conservé.")) updateCard(row,"replaced")}} className="mc-member-btn" style={{margin:0,background:"#eef0f4",color:"#475467"}}>Marquer remplacée</button>
        </div>}
        {busy===row.member.id&&<p className="muted">Enregistrement…</p>}
      </article>)}
    </div>}
  </div>;
}

const inputStyle:React.CSSProperties={display:"block",width:"100%",padding:"11px 12px",marginTop:6,border:"1px solid #d8e0ec",borderRadius:9,background:"#fff",color:"#172b4d"};
