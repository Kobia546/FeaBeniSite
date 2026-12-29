"use client";
import {useState} from "react";
const items=[
["communaute","Communauté","♙",[["donations","/administration/dons","Suivi des dons","♥"],["members","/administration/membres","Membres & cartes","♙"],["general_census","/administration/recensement-general","Recensement général MC2G","▦"],["youth_census","/administration/recensement","Recensement des jeunes","▦"],["baptisms","/administration/baptemes","Gestion des baptêmes","💧"],["prayers","/administration/prieres","Demandes de prière","♡"],["appointments","/administration/rendez-vous","Gestion des rendez-vous","▣"],["prayer_room","/administration/chambre-priere","Autel de prière","🙏"],["testimonials","/administration/temoignages","Témoignages","💬"]]],
["contenu","Contenus du site","▤",[["seminars","/administration/seminaires","Séminaires en ligne","🎓"],["visuals","/administration/visuels","Bannières & visuels","▧"],["news","/administration/actualites","Actualités & annonces","▤"],["events","/administration/evenements","Événements","▦"],["event_invitations","/administration/invitations","Invitations WhatsApp & SMS","✉"]]],
["audiovisuel","Audiovisuel","▶",[["mc2g_tv","/administration/television","MC2G TV","📺"],["replays","/administration/rediffusions","Rediffusions","▶"]]],
["administration","Administration","⚙",[["roles","/administration/roles","Rôles & autorisations","♙"]]]
] as const;
type Grant={module_key:string;can_view:boolean;can_manage:boolean};
export default function AdminNavigation({role,current,permissions=[]}:{role:string;current?:string;permissions?:Grant[]}) {
 const isAdmin=role==="admin";
 const allowed=(key:string)=>isAdmin||permissions.some(p=>p.module_key===key&&(key==="appointments"?p.can_manage:(p.can_view||p.can_manage)));
 const groups=items.map(([id,label,icon,entries])=>({id,label,icon,entries:entries.filter(e=>allowed(e[0]))})).filter(g=>g.entries.length);
 const active=groups.find(g=>g.entries.some(e=>e[1]===current))?.id||"";
 const [expanded,setExpanded]=useState<string>(active||groups[0]?.id||"");
 return <aside className="admin-sidebar" aria-label="Navigation de l’administration">
 <div className="admin-sidebar-brand"><span>MC2G</span><small>{isAdmin?"ADMINISTRATION GÉNÉRALE":"ESPACE RESPONSABLE"}</small></div>
 <p className="admin-sidebar-caption">MENU PRINCIPAL</p>
 <section className="admin-sidebar-group"><a href="/administration" className={current==="/administration"?"is-current":""}>▦ Tableau de bord</a></section>
 {groups.map(g=><section className="admin-sidebar-group" key={g.id}>
 <button type="button" className={"admin-sidebar-trigger "+(g.entries.some(e=>e[1]===current)?"is-active":"")} aria-expanded={expanded===g.id} onClick={()=>setExpanded(expanded===g.id?"":g.id)}>
 <span className="admin-sidebar-group-icon">{g.icon}</span><span>{g.label}</span><span className="admin-sidebar-chevron">{expanded===g.id?"−":"+"}</span></button>
 {expanded===g.id&&<div className="admin-sidebar-items">{g.entries.map(e=><a key={e[1]} href={e[1]} className={current===e[1]?"is-current":""}><span>{e[3]}</span>{e[2]}</a>)}</div>}
 </section>)}
 <a className="admin-sidebar-back" href="/">← Retour au site public</a>
 </aside>;
}