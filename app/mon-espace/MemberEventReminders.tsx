"use client";
import {useState} from "react";
import {createClient} from "@/lib/supabase/client";
type ReminderEvent={event_id:string;title:string;category:string|null;starts_at:string;location:string|null;enabled:boolean};
export default function MemberEventReminders({initial}:{initial:ReminderEvent[]}){
 const [items,setItems]=useState(initial);const [busy,setBusy]=useState<string|null>(null);const [message,setMessage]=useState("");
 function downloadCalendar(item:ReminderEvent){
  const start=new Date(item.starts_at);
  const end=new Date(start.getTime()+90*60*1000);
  const stamp=(d:Date)=>d.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"");
  const escape=(s:string)=>s.replace(/\\/g,"\\\\").replace(/\n/g,"\\n").replace(/,/g,"\\,").replace(/;/g,"\\;");
  const lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//MC2G//Agenda//FR","CALSCALE:GREGORIAN","BEGIN:VEVENT","UID:"+item.event_id+"@mc2g","DTSTAMP:"+stamp(new Date()),"DTSTART:"+stamp(start),"DTEND:"+stamp(end),"SUMMARY:"+escape(item.title),"DESCRIPTION:"+escape(item.category||"Événement MC2G"),...(item.location?["LOCATION:"+escape(item.location)]:[]),"END:VEVENT","END:VCALENDAR"];
  const blob=new Blob([lines.join("\r\n")],{type:"text/calendar;charset=utf-8"});
  const url=URL.createObjectURL(blob);const link=document.createElement("a");link.href=url;link.download="mc2g-"+item.event_id+".ics";link.click();URL.revokeObjectURL(url);
 }
 async function toggle(item:ReminderEvent){setBusy(item.event_id);setMessage("");const supabase=createClient();const {data:{user}}=await supabase.auth.getUser();if(!user){setMessage("Votre session a expiré. Reconnectez-vous.");setBusy(null);return;}const enabled=!item.enabled;const {error}=await supabase.from("event_reminder_preferences").upsert({event_id:item.event_id,user_id:user.id,enabled,updated_at:new Date().toISOString()},{onConflict:"event_id,user_id"});if(error)setMessage("Impossible de modifier le rappel : "+error.message);else setItems(current=>current.map(x=>x.event_id===item.event_id?{...x,enabled}:x));setBusy(null);}
 if(!items.length)return <section className="member-card"><h2>Mes rappels d’événements</h2><p className="member-empty">Vous n’êtes inscrit à aucun événement à venir.</p><a href="/calendrier">Consulter le calendrier →</a></section>;
 return <section className="member-card"><div className="member-section-title"><span className="member-icon">◷</span><div><h2>Mes rappels d’événements</h2><p>Activez un rappel visible dans votre espace membre.</p></div></div><div style={{display:"grid",gap:12,marginTop:14}}>{items.map(item=><article key={item.event_id} style={{padding:14,border:"1px solid #e5eaf3",borderRadius:10}}><strong>{item.title}</strong><p className="muted" style={{fontSize:12,margin:"5px 0"}}>{item.category||"Événement spécial"} · {new Intl.DateTimeFormat("fr-FR",{dateStyle:"full",timeStyle:"short",timeZone:"Africa/Abidjan"}).format(new Date(item.starts_at))}</p>{item.location&&<p className="muted" style={{fontSize:12}}>📍 {item.location}</p>}<label style={{display:"flex",alignItems:"center",gap:9,marginTop:10,fontWeight:750}}><input type="checkbox" checked={item.enabled} disabled={busy===item.event_id} onChange={()=>toggle(item)}/> {busy===item.event_id?"Mise à jour…":item.enabled?"Rappel activé":"Rappel désactivé"}</label><button type="button" onClick={()=>downloadCalendar(item)} style={{marginTop:10,padding:"9px 12px",borderRadius:8,border:"1px solid #d8e0ec",background:"#fff",fontWeight:750}}>Ajouter à mon calendrier</button></article>)}</div>{message&&<p role="status" style={{marginTop:12,color:"#a12626"}}>{message}</p>}<p className="muted" style={{fontSize:12,marginTop:12}}>Ces rappels apparaissent dans votre espace membre. Ils ne déclenchent pas de SMS ni de notification WhatsApp.</p></section>;
}
