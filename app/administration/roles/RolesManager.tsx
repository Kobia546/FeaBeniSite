"use client";

import { useMemo, useState } from "react";
import { saveModulePermissions } from "./actions";

type Member = { id: string; full_name: string | null; phone: string | null; role: string; created_at: string };
type Grant = { can_view: boolean; can_manage: boolean };
type GrantsByUser = Record<string, Record<string, Grant>>;

const modules = [
  ["members","Membres & cartes","Gestion des fiches, cartes et dossiers des membres"],
  ["appointments","Gestion des rendez-vous","Calendrier, quotas et suivi des demandes de rendez-vous"],
  ["general_census","Recensement général MC2G","Fiches personnelles, historique des présences et statistiques générales"],
  ["youth_census","Recensement des jeunes","Consultation et suivi des inscriptions"],
  ["baptisms","Gestion des baptêmes","Suivi des statuts et dates de baptême"],
  ["departments","Départements","Gestion des départements, équipes et activités"],
  ["donations","Suivi des dons","Consultation et gestion des dons"],
  ["prayers","Demandes de prière","Traitement et suivi des demandes"],
  ["testimonials","Témoignages","Modération et publication des témoignages"],
  ["events","Événements","Création et gestion des événements"],
  ["news","Actualités & annonces","Publication des actualités et annonces"],
  ["visuals","Bannières & visuels","Gestion des visuels de l’accueil"],
  ["seminars","Séminaires en ligne","Programmation et inscriptions aux séminaires"],
  ["mc2g_tv","MC2G TV","Gestion de la chaîne et des programmes"],
  ["replays","Rediffusions","Gestion des rediffusions"],
  ["live","Diffusion en direct","Gestion de la diffusion en direct"],
] as const;


export default function RolesManager({ members, currentUserId, permissionsByUser }: { members: Member[]; currentUserId: string; permissionsByUser: GrantsByUser }) {
 const [query,setQuery]=useState("");
 const [savingUser,setSavingUser]=useState<string|null>(null);
 const [saveFeedback,setSaveFeedback]=useState<Record<string,{ok:boolean;message:string}>>({});
 const visible=useMemo(()=>members.filter(m=>{const q=query.trim().toLocaleLowerCase("fr");return !q||[m.full_name||"",m.phone||"",m.id].some(v=>v.toLocaleLowerCase("fr").includes(q))}),[members,query]);
 return <div style={{maxWidth:1120,margin:"0 auto",padding:"30px 18px 55px"}}>
  <a href="/administration" style={{color:"#174b91",fontWeight:800}}>← Tableau de bord</a>
  <p style={{color:"#b17a08",fontSize:10,fontWeight:900,letterSpacing:2,margin:"24px 0 7px"}}>SÉCURITÉ ET ÉQUIPE</p>
  <h1 style={{color:"#09245b",fontSize:32,fontWeight:900,margin:0}}>Rôles et autorisations</h1>
  <p style={{color:"#687791",lineHeight:1.6}}>Attribuez à chaque membre la responsabilité d’une ou plusieurs rubriques. Pour chaque rubrique, choisissez « Consulter » ou « Gérer ». La gestion inclut la consultation.</p>
  <section style={{...panel,display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12,marginBottom:18}}>
   <label style={label}>Rechercher un membre<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Nom, téléphone ou identifiant" style={field}/></label>
   <div style={{color:"#718099",fontSize:12,alignSelf:"end"}}>Tous les comptes inscrits ont le rôle « Membre ». Les accès supplémentaires se donnent uniquement par rubrique.</div>
  </section>
  <div style={{display:"flex",justifyContent:"space-between",gap:10,flexWrap:"wrap",marginBottom:12}}><strong style={{color:"#10234e"}}>{visible.length} compte(s)</strong><span style={{color:"#7b879a",fontSize:11}}>Les autorisations sont enregistrées par membre et par rubrique.</span></div>
  <div style={{display:"grid",gap:14}}>
   {visible.map(member=>{const grants=permissionsByUser[member.id]||{};return <article key={member.id} style={{...panel,padding:18}}>
    <div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap",alignItems:"center"}}>
     <div><strong style={{color:"#10234e",fontSize:16}}>{member.full_name||"Nom non renseigné"}</strong><p style={{color:"#718099",fontSize:12,margin:"5px 0"}}>{member.phone||"Téléphone non renseigné"}</p><span style={roleBadge}>{member.role==="admin"?"Administrateur général":"Membre"}</span>{member.id===currentUserId&&<p style={{color:"#9a6b00",fontSize:11,margin:"7px 0 0"}}>Compte administrateur général : accès complet conservé.</p>}</div>

    </div>
    {member.id!==currentUserId&&member.role!=="admin"&&<form onSubmit={async (event)=>{event.preventDefault();const form=event.currentTarget;const formData=new FormData(form);setSavingUser(member.id);setSaveFeedback(prev=>({...prev,[member.id]:{ok:true,message:"Enregistrement en cours…"}}));const result=await saveModulePermissions(formData);setSaveFeedback(prev=>({...prev,[member.id]:result}));setSavingUser(null);}} style={{marginTop:18,borderTop:"1px solid #e9edf4",paddingTop:15}}>
     <input type="hidden" name="user_id" value={member.id}/>
     <h3 style={{margin:"0 0 10px",fontSize:14,color:"#10234e"}}>Autorisations par rubrique</h3>
     <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(235px,1fr))",gap:8}}>
      {modules.map(([key,title,description])=>{const g=grants[key]||{can_view:false,can_manage:false};return <div key={key} style={{border:"1px solid #e7ebf2",borderRadius:10,padding:11}}>
       <strong style={{display:"block",fontSize:12,color:"#20375e"}}>{title}</strong><span style={{display:"block",fontSize:10,color:"#8290a5",margin:"3px 0 8px"}}>{description}</span>
       <div style={{display:"flex",gap:15,flexWrap:"wrap"}}><label style={checkLabel}><input type="checkbox" name={key+"_view"} defaultChecked={g.can_view||g.can_manage}/> Consulter</label><label style={checkLabel}><input type="checkbox" name={key+"_manage"} defaultChecked={g.can_manage}/> Gérer</label></div>
      </div>})}
     </div>
     <div style={{display:"flex",justifyContent:"flex-end",marginTop:13}}><button type="submit" disabled={savingUser===member.id} style={{...button,opacity:savingUser===member.id?0.65:1}}>{savingUser===member.id?"Enregistrement…":"Enregistrer les autorisations"}</button></div>
     {saveFeedback[member.id]&&<p role={saveFeedback[member.id].ok?"status":"alert"} style={{margin:"10px 0 0",fontSize:12,fontWeight:700,color:saveFeedback[member.id].ok?"#176b3a":"#b42318"}}>{saveFeedback[member.id].message}</p>}
    </form>}
    {member.role==="admin"&&member.id!==currentUserId&&<p style={{fontSize:11,color:"#8a6500",margin:"14px 0 0"}}>L’administrateur général conserve automatiquement l’accès complet à toutes les rubriques.</p>}
   </article>})}
   {!visible.length&&<p style={{...panel,color:"#718099"}}>Aucun compte ne correspond à cette recherche.</p>}
  </div>
  <p style={{color:"#8a96aa",fontSize:11,marginTop:22,lineHeight:1.6}}>Le rôle « Membre » reste identique pour tous les utilisateurs inscrits. Les autorisations attribuées ici ajoutent uniquement la responsabilité des rubriques sélectionnées. Seul l’administrateur général peut les modifier.</p>
 </div>;
}
const panel:React.CSSProperties={background:"#fff",border:"1px solid #e5eaf3",borderRadius:16,padding:16};
const label:React.CSSProperties={color:"#44536b",fontSize:12,fontWeight:700};
const field:React.CSSProperties={display:"block",width:"100%",padding:"10px 11px",marginTop:6,border:"1px solid #d8e0ec",borderRadius:9,background:"#fff",color:"#172b4d"};
const button:React.CSSProperties={border:0,borderRadius:9,padding:"11px 15px",background:"#0c3477",color:"#fff",fontWeight:800,cursor:"pointer"};
const roleBadge:React.CSSProperties={display:"inline-block",padding:"5px 9px",borderRadius:999,background:"#edf2fa",color:"#244a83",fontSize:11,fontWeight:800};
const checkLabel:React.CSSProperties={display:"flex",alignItems:"center",gap:5,fontSize:11,color:"#40516b"};
