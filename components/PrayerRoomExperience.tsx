"use client";
import {useMemo,useState} from "react";
type AudioItem={id:string;title:string;description:string|null;category:string;audio_url:string;duration_seconds:number|null};
type Reading={id:string;title:string;reference:string;content:string;reflection:string|null;prayer:string|null;reading_date:string};
type Meditation={id:string;title:string;summary:string|null;content:string;scripture_reference:string|null;created_at:string};
type Program={id:string;title:string;description:string|null;theme:string|null;starts_at:string;ends_at:string|null;meeting_url:string|null};
const tabs=[["audios","Prières audio"],["readings","Lectures bibliques"],["meditations","Méditations"],["programs","Intercession"]] as const;
const date=(v:string)=>new Intl.DateTimeFormat("fr-FR",{dateStyle:"medium",timeZone:"Africa/Abidjan"}).format(new Date(v));
export default function PrayerRoomExperience({audios,readings,meditations,programs}:{audios:AudioItem[];readings:Reading[];meditations:Meditation[];programs:Program[]}){
 const [tab,setTab]=useState<(typeof tabs)[number][0]>("audios"),[active,setActive]=useState<AudioItem|null>(audios[0]||null),[query,setQuery]=useState("");
 const filtered=useMemo(()=>audios.filter(a=>(a.title+" "+a.category+" "+(a.description||"")).toLocaleLowerCase("fr").includes(query.toLocaleLowerCase("fr"))),[audios,query]);
 return <main className="prayer-room">
  <section className="prayer-room-hero"><p className="prayer-room-kicker">MAISON CHARISMATIQUE DE LA 2NDE GLOIRE</p><h1>Chambre de prière<br/><span>virtuelle</span></h1><p>Un lieu de communion avec Dieu, à toute heure et où que vous soyez.</p><blockquote>« Priez sans cesse. »<small>1 Thessaloniciens 5:17</small></blockquote><a href="#espace-priere">Entrer dans la prière ↓</a></section>
  <section className="prayer-room-content" id="espace-priere"><header><span>VOTRE RENDEZ-VOUS AVEC DIEU</span><h2>Que souhaitez-vous vivre aujourd’hui ?</h2><p>Choisissez un espace et prenez un temps à part dans la présence de Dieu.</p></header>
   <nav className="prayer-room-tabs" aria-label="Espaces de prière">{tabs.map(([id,label])=><button key={id} className={tab===id?"is-active":""} onClick={()=>setTab(id)}>{label}</button>)}</nav>
   {tab==="audios"&&<section className="prayer-room-library"><div className="prayer-room-library-head"><div><h3>Bibliothèque de prières audio</h3><p>Enregistrements MC2G et nouvelles productions.</p></div><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher une prière…" aria-label="Rechercher une prière"/></div>
    {active&&<div className="prayer-room-player"><div><span>LECTURE EN COURS</span><strong>{active.title}</strong><small>{active.category}</small><audio key={active.id} controls preload="none" src={active.audio_url}>Votre navigateur ne prend pas en charge l’audio.</audio></div></div>}
    {filtered.length?<div className="prayer-room-audio-list">{filtered.map((a,i)=><button key={a.id} className={"prayer-room-audio-item"+(active?.id===a.id?" selected":"")} onClick={()=>setActive(a)}><span>{String(i+1).padStart(2,"0")}</span><span><strong>{a.title}</strong><small>{a.category}{a.description?" · "+a.description:""}</small></span><b>▷</b></button>)}</div>:<p className="prayer-room-empty">Aucun audio publié pour le moment. La bibliothèque sera enrichie avec les enregistrements et productions MC2G.</p>}
   </section>}
   {tab==="readings"&&<div className="prayer-room-cards">{readings.map(x=><article className="prayer-room-card scripture" key={x.id}><span>LECTURE BIBLIQUE · {date(x.reading_date)}</span><h3>{x.title}</h3><b>{x.reference}</b><p>{x.content}</p>{x.reflection&&<><h4>Pour méditer</h4><p>{x.reflection}</p></>}{x.prayer&&<blockquote>{x.prayer}</blockquote>}</article>)}{!readings.length&&<p className="prayer-room-empty">Les lectures bibliques quotidiennes seront publiées ici.</p>}</div>}
   {tab==="meditations"&&<div className="prayer-room-cards">{meditations.map(x=><article className="prayer-room-card" key={x.id}><span>MÉDITATION SPIRITUELLE</span><h3>{x.title}</h3>{x.scripture_reference&&<b>{x.scripture_reference}</b>}{x.summary&&<p>{x.summary}</p>}<p>{x.content}</p></article>)}{!meditations.length&&<p className="prayer-room-empty">Les méditations et enseignements seront bientôt disponibles.</p>}</div>}
   {tab==="programs"&&<div className="prayer-room-cards">{programs.map(x=><article className="prayer-room-card program" key={x.id}><span>PROGRAMME D’INTERCESSION</span><h3>{x.title}</h3>{x.theme&&<b>{x.theme}</b>}<p>{x.description}</p><strong>{date(x.starts_at)}{x.ends_at?" – "+date(x.ends_at):""}</strong>{x.meeting_url&&<a href={x.meeting_url} target="_blank" rel="noreferrer">Rejoindre le programme →</a>}</article>)}{!programs.length&&<p className="prayer-room-empty">Les prochains programmes d’intercession seront annoncés ici.</p>}</div>}
   <aside className="prayer-room-request"><div><span>NOUS VOULONS PRIER AVEC VOUS</span><h3>Vous avez un sujet de prière ?</h3><p>L’équipe d’intercession MC2G recevra votre intention avec attention et confidentialité.</p></div><a href="/priere">Déposer une intention de prière →</a></aside>
  </section>
 </main>;
}
