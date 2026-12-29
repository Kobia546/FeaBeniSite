"use client";
import {useState} from "react";
import {createClient} from "@/lib/supabase/client";
export default function InvitationResponse({token,initialStatus}:{token:string;initialStatus:string}){
 const [status,setStatus]=useState(initialStatus);const [busy,setBusy]=useState(false);const [error,setError]=useState("");
 async function respond(value:"confirmed"|"declined"){
  setBusy(true);setError("");
  const {data,error}=await createClient().rpc("mc2g_respond_event_invitation",{invitation_token:token,response_status:value});
  if(error||!data){setError("Votre réponse n’a pas pu être enregistrée. Réessayez.");setBusy(false);return;}
  setStatus(value);setBusy(false);
 }
 return <section><h2 style={{fontFamily:"Georgia,serif",color:"#602e39"}}>Confirmez votre présence</h2>{status==="confirmed"?<p role="status" style={{color:"#17643a",fontWeight:800}}>Merci ! Votre présence est confirmée.</p>:status==="declined"?<p role="status">Votre réponse a été enregistrée. Merci de nous avoir informés.</p>:<div style={{display:"flex",justifyContent:"center",gap:10,flexWrap:"wrap"}}><button disabled={busy} onClick={()=>respond("confirmed")} style={{padding:"13px 18px",border:0,borderRadius:9,background:"#17643a",color:"#fff",fontWeight:800}}>Je serai présent(e)</button><button disabled={busy} onClick={()=>respond("declined")} style={{padding:"13px 18px",border:"1px solid #a98b80",borderRadius:9,background:"#fff",color:"#602e39",fontWeight:800}}>Je ne pourrai pas venir</button></div>}{error&&<p role="alert" style={{color:"#b42318"}}>{error}</p>}</section>;
}
