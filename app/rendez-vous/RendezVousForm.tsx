"use client";

import {useMemo,useState} from "react";
import {useRouter} from "next/navigation";
import {createClient} from "@/lib/supabase/client";

type Day={appointment_date:string;max_people:number;booked:number;booked_times:string[]};
const months=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
const weekdays=["Lun","Mar","Mer","Jeu","Ven","Sam","Dim"];
const keyOf=(y:number,m:number,d:number)=>`${y}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
export default function RendezVousForm({initialDays}:{initialDays:Day[]}){
 const router=useRouter();const supabase=createClient();
 const today=new Date();const [month,setMonth]=useState(new Date(today.getFullYear(),today.getMonth(),1));
 const [selected,setSelected]=useState("");const [selectedTime,setSelectedTime]=useState("");const [name,setName]=useState("");const [phone,setPhone]=useState("");const [message,setMessage]=useState("");
 const [busy,setBusy]=useState(false);const [feedback,setFeedback]=useState<{ok:boolean;text:string}|null>(null);
 const byDate=useMemo(()=>new Map(initialDays.map(d=>[d.appointment_date,d])),[initialDays]);
 const year=month.getFullYear(),mon=month.getMonth(),first=(new Date(year,mon,1).getDay()+6)%7,total=new Date(year,mon+1,0).getDate();
 const calendar=[...Array(first).fill(null),...Array.from({length:total},(_,i)=>i+1)];
 const selectedDay=selected?byDate.get(selected):undefined;const slots=["14:00","14:45","15:30","16:15","17:00","17:45"];
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();if(!selectedDay||selectedDay.booked>=selectedDay.max_people||!selectedTime||selectedDay.booked_times.includes(selectedTime)||!message.trim())return;
  setBusy(true);setFeedback(null);
  const {data,error}=await supabase.rpc("mc2g_submit_prophet_appointment",{p_full_name:name,p_phone:phone,p_appointment_date:selected,p_appointment_time:selectedTime,p_message:message});
  setBusy(false);
  if(error){setFeedback({ok:false,text:error.message.includes("capacité")?"Cette date vient d’atteindre sa capacité. Choisissez une autre date.":"La demande n’a pas pu être envoyée. Vérifiez les informations puis réessayez."});router.refresh();return;}
  setFeedback({ok:true,text:"Votre demande de rendez-vous a bien été transmise à l’équipe MC2G. Elle sera examinée par l’administration."});
  setName("");setPhone("");setMessage("");setSelected("");setSelectedTime("");router.refresh();
 }
 return <div className="mc-appointment-shell">
  <section className="mc-appointment-intro"><span>MAISON CHARISMATIQUE DE LA 2NDE GLOIRE</span><h1>Prendre rendez-vous</h1><p>Les réceptions ont lieu les mardis et mercredis, de 14 h à 18 h 30. Chaque rendez-vous dure 45 minutes.</p></section>
  {feedback&&<div role="status" className={feedback.ok?"mc-appointment-success":"mc-appointment-error"}>{feedback.text}</div>}
  <div className="mc-appointment-layout">
   <section className="mc-appointment-card">
    <div className="mc-appointment-card-head"><div><span>ÉTAPE 1</span><h2>Choisir une date et un horaire</h2></div><span className="mc-appointment-legend"><i/> Disponible</span></div>
    <div className="mc-appointment-month"><button type="button" aria-label="Mois précédent" disabled={year===today.getFullYear()&&mon===today.getMonth()} onClick={()=>setMonth(new Date(year,mon-1,1))}>‹</button><strong>{months[mon]} {year}</strong><button type="button" aria-label="Mois suivant" onClick={()=>setMonth(new Date(year,mon+1,1))}>›</button></div>
    <div className="mc-appointment-calendar">
     {weekdays.map(w=><span className="mc-appointment-weekday" key={w}>{w}</span>)}
     {calendar.map((day,i)=>{if(!day)return <span key={"blank-"+i}/>;const key=keyOf(year,mon,day);const item=byDate.get(key);const past=key<keyOf(today.getFullYear(),today.getMonth(),today.getDate());const full=!!item&&item.booked>=item.max_people;const enabled=!!item&&!full&&!past;return <button key={key} type="button" disabled={!enabled} aria-pressed={selected===key} className={`mc-appointment-date ${enabled?"is-open":""} ${full?"is-full":""} ${selected===key?"is-selected":""}`} onClick={()=>{setSelected(key);setSelectedTime("");setFeedback(null)}} title={!item?"Aucune réception prévue":full?"Capacité atteinte":"Date disponible"}>{day}</button>})}
    </div>
    <p className="mc-appointment-calendar-note">{initialDays.length===0?"Les mardis et mercredis sont proposés automatiquement sur les 90 prochains jours. Les jours bloqués par l’administration ne sont pas affichés.":"Les dates grisées sont fermées ou ont atteint leur capacité maximale."}</p>
    {selectedDay&&<div className="mc-appointment-capacity">Horaires disponibles le {new Date(selected+"T12:00:00").toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"})} :</div>}
    {selectedDay&&<div className="mc-appointment-slots" role="group" aria-label="Choisir une heure">{slots.map(time=>{const taken=selectedDay.booked_times.includes(time);return <button key={time} type="button" disabled={taken} aria-pressed={selectedTime===time} className={`mc-appointment-date ${selectedTime===time?"is-selected":""}`} onClick={()=>{setSelectedTime(time);setFeedback(null)}}>{time}{taken?" · Réservé":""}</button>})}</div>}
   </section>
   <section className="mc-appointment-card">
    <div className="mc-appointment-card-head"><div><span>ÉTAPE 2</span><h2>Vos coordonnées</h2></div></div>
    <form onSubmit={submit} className="mc-appointment-form">
     <label>Nom et prénoms *<input required minLength={2} maxLength={120} value={name} onChange={e=>setName(e.target.value)} placeholder="Votre nom complet"/></label>
     <label>Numéro de téléphone *<input required minLength={6} maxLength={40} value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+225 07 00 00 00 00" type="tel"/></label>
     <label>Objet du rendez-vous * <small>(Pourquoi souhaitez-vous rencontrer l’Homme de Dieu ?)</small><textarea required rows={4} maxLength={3000} value={message} onChange={e=>setMessage(e.target.value)} placeholder="Expliquez brièvement l’objet de votre demande."/></label>
     <button type="submit" disabled={!selectedDay||!selectedTime||!message.trim()||busy}>{busy?"Envoi en cours…":"Envoyer ma demande"}</button>
     {!selectedDay&&<p className="mc-appointment-hint">Sélectionnez une date puis un créneau horaire de 45 minutes.</p>}
     <p className="mc-appointment-privacy">Vos informations sont transmises uniquement à l’équipe autorisée pour le traitement de votre rendez-vous.</p>
    </form>
   </section>
  </div>
 </div>;
}
