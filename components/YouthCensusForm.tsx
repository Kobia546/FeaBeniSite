"use client";
import { createClient } from "@supabase/supabase-js";
import { useState } from "react";
const supabase=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL||"http://127.0.0.1:54321",process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||"mc2g-build-placeholder-key",{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
const situations=["Élève","Étudiant","Salarié","Entrepreneur","Sans emploi","Autre"];
const input:React.CSSProperties={width:"100%",padding:"13px 14px",border:"1px solid #d8e2dc",borderRadius:12,background:"#fff",color:"#183326",fontSize:15};
const label:React.CSSProperties={display:"block",fontWeight:800,color:"#244333",fontSize:14,marginBottom:8};
type Values={full_name:string;gender:string;birth_date:string;phone:string;residence:string;marital_status:string;education_level:string;current_situation:string[];current_activity:string;ministry:string};
const empty:Values={full_name:"",gender:"",birth_date:"",phone:"",residence:"",marital_status:"",education_level:"",current_situation:[],current_activity:"",ministry:""};
export default function YouthCensusForm(){
 const [v,setV]=useState<Values>(empty);const [busy,setBusy]=useState(false);const [done,setDone]=useState(false);const [error,setError]=useState("");
 const update=(key:keyof Values,value:string)=>setV(old=>({...old,[key]:value}));
 const toggle=(value:string)=>setV(old=>({...old,current_situation:old.current_situation.includes(value)?old.current_situation.filter(x=>x!==value):[...old.current_situation,value]}));
 async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setError("");const {error}=await supabase.from("youth_census").insert({...v,full_name:v.full_name.trim(),phone:v.phone.trim(),residence:v.residence.trim(),current_activity:v.current_activity.trim(),ministry:v.ministry.trim()});if(error){console.error(error);setError("L’enregistrement n’a pas abouti. Réessayez dans quelques instants.");setBusy(false);return;}setDone(true);setBusy(false);}
 if(done)return <section style={{background:"#fff",padding:30,borderRadius:20,textAlign:"center",border:"1px solid #dce9df"}}><div style={{fontSize:48,color:"#16834a"}}>✓</div><h2 style={{color:"#126b3b"}}>Recensement enregistré</h2><p style={{color:"#476452"}}>Merci pour votre participation ! Que Dieu vous bénisse abondamment.</p></section>;
 return <form onSubmit={submit} style={{display:"grid",gap:18}}>
 <div><label style={label} htmlFor="yc-name">1. Nom(s) et prénom(s)</label><input id="yc-name" required minLength={2} maxLength={180} autoComplete="name" style={input} value={v.full_name} onChange={e=>update("full_name",e.target.value)} /></div>
 <fieldset style={{border:"1px solid #d8e2dc",borderRadius:12,padding:14}}><legend style={{fontWeight:800,color:"#244333",padding:"0 6px"}}>2. Sexe</legend><div style={{display:"flex",gap:22,flexWrap:"wrap"}}>{["Masculin","Féminin"].map(x=><label key={x} style={{display:"flex",alignItems:"center",gap:8}}><input required type="radio" name="yc-gender" checked={v.gender===x} onChange={()=>update("gender",x)}/>{x}</label>)}</div></fieldset>
 <div><label style={label} htmlFor="yc-birth">3. Date de naissance</label><input id="yc-birth" required type="date" max={new Date().toISOString().slice(0,10)} style={input} value={v.birth_date} onChange={e=>update("birth_date",e.target.value)}/></div>
 <div><label style={label} htmlFor="yc-phone">4. Numéro de téléphone / WhatsApp</label><input id="yc-phone" required type="tel" autoComplete="tel" maxLength={30} style={input} value={v.phone} onChange={e=>update("phone",e.target.value)} placeholder="+225 …"/></div>
 <div><label style={label} htmlFor="yc-residence">5. Commune et quartier de résidence</label><input id="yc-residence" required maxLength={180} style={input} value={v.residence} onChange={e=>update("residence",e.target.value)} /></div>
 <div><label style={label} htmlFor="yc-marital">6. Situation matrimoniale</label><input id="yc-marital" required maxLength={80} style={input} value={v.marital_status} onChange={e=>update("marital_status",e.target.value)} /></div>
 <div><label style={label} htmlFor="yc-education">7. Niveau d'études</label><input id="yc-education" required maxLength={100} style={input} value={v.education_level} onChange={e=>update("education_level",e.target.value)} /></div>
 <fieldset style={{border:"1px solid #d8e2dc",borderRadius:13,padding:15}}><legend style={{fontWeight:800,color:"#244333",padding:"0 6px"}}>8. Situation actuelle</legend><p style={{fontSize:12,color:"#6b7e72",marginTop:0}}>Cochez la ou les cases correspondantes.</p><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(135px,1fr))",gap:12}}>{situations.map(x=><label key={x} style={{display:"flex",gap:9,alignItems:"center"}}><input type="checkbox" checked={v.current_situation.includes(x)} onChange={()=>toggle(x)}/>{x}</label>)}</div></fieldset>
 <div><label style={label} htmlFor="yc-activity">9. Profession, filière d'études ou activité actuelle</label><textarea id="yc-activity" required maxLength={220} rows={3} style={{...input,resize:"vertical"}} value={v.current_activity} onChange={e=>update("current_activity",e.target.value)}/></div>
 <div><label style={label} htmlFor="yc-ministry">10. Département ou ministère dans lequel vous êtes engagé(e) à l'église</label><input id="yc-ministry" required maxLength={180} style={input} value={v.ministry} onChange={e=>update("ministry",e.target.value)}/></div>
 {error&&<p role="alert" style={{color:"#b42318",background:"#fff0ee",padding:12,borderRadius:10}}>{error}</p>}
 <button disabled={busy} type="submit" style={{background:"#16834a",color:"#fff",border:0,borderRadius:13,padding:16,fontSize:16,fontWeight:900,cursor:busy?"wait":"pointer"}}>{busy?"Enregistrement…":"Envoyer ma fiche de recensement"}</button>
 <p style={{fontSize:12,color:"#6b7e72",lineHeight:1.5,margin:0}}>Les informations recueillies sont réservées au recensement interne des jeunes de la MC2G.</p>
 </form>;
}
