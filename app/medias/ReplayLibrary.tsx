"use client";
import {useMemo,useState} from "react";
type Replay={id:string;title:string;description:string|null;youtube_video_id:string;category:string|null;published_at:string|null};
const categories=["Toutes","Prédication","Culte","Enseignement","Témoignage","Prière"];
export default function ReplayLibrary({items}:{items:Replay[]}){
 const [category,setCategory]=useState("Toutes");
 const [query,setQuery]=useState("");
 const [sort,setSort]=useState("newest");
 const visible=useMemo(()=>{
  const q=query.trim().toLocaleLowerCase("fr");
  return items.filter(x=>(category==="Toutes"||(x.category||"Prédication")===category)&&(!q||x.title.toLocaleLowerCase("fr").includes(q)||(x.description||"").toLocaleLowerCase("fr").includes(q)))
   .sort((a,b)=>{const da=a.published_at?new Date(a.published_at).getTime():0;const db=b.published_at?new Date(b.published_at).getTime():0;return sort==="oldest"?da-db:db-da;});
 },[items,category,query,sort]);
 return <div style={{marginTop:16}}>
  <label style={{display:"block",fontWeight:800,marginBottom:8}}>Rechercher une prédication ou un enseignement</label>
  <input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher par titre ou description…" style={{width:"100%",padding:13,border:"1px solid #dce4ef",borderRadius:10,marginBottom:14}}/>
  <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:14}}>
   {categories.map(value=><button key={value} type="button" onClick={()=>setCategory(value)} aria-pressed={category===value} style={{padding:"9px 13px",borderRadius:999,border:category===value?"1px solid #09245b":"1px solid #dce4ef",background:category===value?"#09245b":"#fff",color:category===value?"#fff":"#294267",fontWeight:800,fontSize:12}}>{value}</button>)}
  </div>
  <label style={{display:"flex",alignItems:"center",gap:10,fontWeight:700,marginBottom:16}}>Trier par
   <select value={sort} onChange={e=>setSort(e.target.value)} style={{padding:9,border:"1px solid #dce4ef",borderRadius:8}}>
    <option value="newest">Plus récentes</option><option value="oldest">Plus anciennes</option>
   </select>
  </label>
  <p className="muted" style={{fontSize:13,marginBottom:12}}>{visible.length} vidéo(s)</p>
  {!visible.length?<p className="muted">Aucune rediffusion ne correspond à votre recherche.</p>:<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:16}}>{visible.map(item=><article key={item.id} style={{border:"1px solid #e5eaf3",borderRadius:14,padding:12}}><div style={{aspectRatio:"16 / 9"}}><iframe src={"https://www.youtube-nocookie.com/embed/"+item.youtube_video_id} title={item.title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen style={{width:"100%",height:"100%",border:0,borderRadius:10}}/></div><p className="mc-eyebrow" style={{marginTop:10}}>{item.category||"Prédication"}</p><h3 style={{fontWeight:800,marginTop:4}}>{item.title}</h3>{item.description&&<p className="muted" style={{fontSize:13}}>{item.description}</p>}{item.published_at&&<p className="muted" style={{fontSize:12,marginTop:8}}>Publié le {new Intl.DateTimeFormat("fr-FR",{dateStyle:"long",timeZone:"Africa/Abidjan"}).format(new Date(item.published_at))}</p>}</article>)}</div>}
 </div>;
}
