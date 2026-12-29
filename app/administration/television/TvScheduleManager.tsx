"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const days=["Dimanche","Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi"];
const field:React.CSSProperties={width:"100%",padding:11,border:"1px solid #d8e0ec",borderRadius:9,color:"#172b4d",background:"#fff",font:"inherit"};
type Program={id:string;title:string;show_name:string|null};
type Slot={id:string;program_id:string;day_of_week:number;start_time:string;end_time:string;is_active:boolean;church_tv_programs?:{title:string;show_name:string|null}|null};

export default function TvScheduleManager({programs,initialSlots}:{programs:Program[];initialSlots:Slot[]}){
 const router=useRouter();
 const [slots,setSlots]=useState(initialSlots);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 async function add(formData:FormData){
  setBusy(true);setMessage("");
  try{
   const start=String(formData.get("start_time")||"");
   const end=String(formData.get("end_time")||"");
   if(!start||!end||start>=end)throw new Error("L'heure de fin doit être après l'heure de début.");
   const day=Number(formData.get("day_of_week"));
   const overlaps=slots.some(slot=>slot.day_of_week===day && start<slot.end_time.slice(0,5) && end>slot.start_time.slice(0,5));
   if(overlaps)throw new Error("Ce créneau chevauche déjà une autre émission de ce jour.");
   const supabase=createClient();
   const {data:{user}}=await supabase.auth.getUser();
   if(!user)throw new Error("Votre session a expiré. Reconnectez-vous.");
   const {data,error}=await supabase.from("church_tv_schedule").insert({
    program_id:String(formData.get("program_id")),
    day_of_week:day,
    start_time:start,end_time:end
   }).select("id,program_id,day_of_week,start_time,end_time,is_active,church_tv_programs(title,show_name)").single();
   if(error)throw new Error(error.message);
   setSlots(current=>[...current,data as unknown as Slot].sort((a,b)=>a.day_of_week-b.day_of_week||a.start_time.localeCompare(b.start_time)));
   (document.getElementById("mc2g-schedule-form") as HTMLFormElement)?.reset();
   setMessage("Créneau ajouté avec succès.");
   router.refresh();
  }catch(error){setMessage(error instanceof Error?error.message:"Enregistrement impossible.");}
  finally{setBusy(false);}
 }
 async function remove(id:string){
  const supabase=createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user){setMessage("Votre session a expiré. Reconnectez-vous.");return;}
  const {error}=await supabase.from("church_tv_schedule").delete().eq("id",id);
  if(error){setMessage(error.message);return;}
  setSlots(current=>current.filter(slot=>slot.id!==id));
  setMessage("Créneau supprimé.");
  router.refresh();
 }
 return <section className="panel" style={{padding:20,marginTop:24}}>
  <h2 style={{fontSize:22,fontWeight:900,color:"#10234e"}}>Grille hebdomadaire de programmation</h2>
  <p className="muted">Définissez les jours et heures de passage des émissions. Horaires en heure locale de Côte d’Ivoire (UTC).</p>
  <form id="mc2g-schedule-form" action={add} style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(145px,1fr))",gap:10,marginTop:14}}>
   <label style={{display:"grid",gap:5,fontSize:12,fontWeight:800}}>Émission
    <select name="program_id" required style={field}>{programs.map(p=><option key={p.id} value={p.id}>{p.show_name||"Émission"} — {p.title}</option>)}</select>
   </label>
   <label style={{display:"grid",gap:5,fontSize:12,fontWeight:800}}>Jour
    <select name="day_of_week" style={field}>{days.map((day,index)=><option key={day} value={index}>{day}</option>)}</select>
   </label>
   <label style={{display:"grid",gap:5,fontSize:12,fontWeight:800}}>Début<input name="start_time" type="time" required style={field}/></label>
   <label style={{display:"grid",gap:5,fontSize:12,fontWeight:800}}>Fin<input name="end_time" type="time" required style={field}/></label>
   <button type="submit" disabled={busy||programs.length===0} style={{alignSelf:"end",padding:12,border:0,borderRadius:9,background:"#0b3475",color:"#fff",fontWeight:900}}>{busy?"Enregistrement…":"Ajouter le créneau"}</button>
  </form>
  {message&&<p role="status" style={{fontSize:13,color:message.includes("succès")?"#176b3a":"#a32920"}}>{message}</p>}
  <div style={{display:"grid",gap:8,marginTop:14}}>
   {days.map((day,index)=>{
    const daySlots=slots.filter(slot=>slot.day_of_week===index).sort((a,b)=>a.start_time.localeCompare(b.start_time));
    if(!daySlots.length)return null;
    return <div key={day} style={{border:"1px solid #e2e8f0",borderRadius:10,padding:12}}>
     <strong style={{color:"#10234e"}}>{day}</strong>
     <div style={{display:"grid",gap:7,marginTop:8}}>
      {daySlots.map(slot=>{
       const program=slot.church_tv_programs||programs.find(p=>p.id===slot.program_id);
       return <div key={slot.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,flexWrap:"wrap"}}>
        <span style={{fontSize:13}}><b>{slot.start_time.slice(0,5)} – {slot.end_time.slice(0,5)}</b> · {program?.show_name||"Émission"} — {program?.title||""}</span>
        <button type="button" onClick={()=>remove(slot.id)} style={{border:0,background:"#fff0ef",color:"#a32920",padding:"6px 10px",borderRadius:7,fontWeight:800}}>Supprimer</button>
       </div>;
      })}
     </div>
    </div>;
   })}
  </div>
  {!slots.length&&<p className="muted">Aucun créneau configuré pour le moment.</p>}
 </section>;
}
