"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function EventRegistration({eventId,initialRegistered,canRegister}:{eventId:string;initialRegistered:boolean;canRegister:boolean}){
 const [registered,setRegistered]=useState(initialRegistered);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 const supabase=createClient();
 async function toggle(){
  if(!canRegister){window.location.href="/connexion?next=/calendrier";return;}
  setBusy(true);setMessage("");
  try{
   if(registered){
    const {error}=await supabase.from("event_registrations").delete().eq("event_id",eventId);
    if(error)throw error;
    setRegistered(false);setMessage("Votre participation a été annulée.");
   }else{
    const {error}=await supabase.from("event_registrations").insert({event_id:eventId});
    if(error){if(error.code==="23505")setRegistered(true);else throw error;}
    else setRegistered(true);
    setMessage("Votre participation est enregistrée.");
   }
  }catch(error){
   setMessage(error instanceof Error?error.message:"Impossible d’enregistrer votre participation.");
  }finally{setBusy(false);}
 }
 return <div style={{marginTop:14}}>
  <button type="button" disabled={busy} onClick={toggle} className="mc-member-btn" style={{margin:0,background:registered?"#e8edf5":"#0b3475",color:registered?"#08245c":"#fff"}}>
   {busy?"Traitement…":registered?"Annuler ma participation":"Je participerai"}
  </button>
  {message&&<p role="status" style={{fontSize:12,marginTop:7,color:"#52627a"}}>{message}</p>}
  {!canRegister&&<p style={{fontSize:12,marginTop:7,color:"#64748b"}}>Connectez-vous pour confirmer votre participation.</p>}
 </div>;
}
