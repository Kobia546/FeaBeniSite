import {notFound} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import InvitationResponse from "./InvitationResponse";
export const dynamic="force-dynamic";
export const metadata={title:"Votre invitation | MC2G"};
export default async function InvitationPage({params}:{params:Promise<{token:string}>}){
 const {token}=await params;
 if(!/^[0-9a-f-]{36}$/i.test(token))notFound();
 const supabase=await createClient();
 const {data,error}=await supabase.rpc("mc2g_get_event_invitation",{invitation_token:token});
 if(error||!data)notFound();
 const event=data.event as {title:string;category:string|null;description:string|null;starts_at:string;ends_at:string|null;location:string|null;image_url:string|null};
 const date=new Intl.DateTimeFormat("fr-FR",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"Africa/Abidjan"}).format(new Date(event.starts_at));
 const time=new Intl.DateTimeFormat("fr-FR",{hour:"2-digit",minute:"2-digit",timeZone:"Africa/Abidjan"}).format(new Date(event.starts_at));
 return <main style={{minHeight:"100vh",background:"radial-gradient(circle at top,#f9eee8,#f5f1e9 45%,#e8e2d8)",padding:"28px 14px",display:"grid",placeItems:"center"}}><article style={{maxWidth:680,width:"100%",background:"#fffdf8",border:"1px solid #d9c49b",boxShadow:"0 20px 60px #3a281522",borderRadius:24,overflow:"hidden",textAlign:"center",color:"#432d2b"}}>{event.image_url&&<img src={event.image_url} alt="" style={{width:"100%",maxHeight:260,objectFit:"cover"}}/>}<div style={{padding:"clamp(24px,6vw,52px)"}}><p style={{letterSpacing:4,fontSize:11,fontWeight:900,color:"#987443"}}>MAISON CHARISMATIQUE DE LA 2NDE GLOIRE</p><div style={{fontSize:30,color:"#a47b43",margin:"14px 0"}}>✦</div><p style={{fontFamily:"Georgia,serif",fontSize:22,fontStyle:"italic"}}>Vous êtes cordialement invité(e)</p><h1 style={{fontFamily:"Georgia,serif",fontSize:"clamp(30px,7vw,48px)",lineHeight:1.12,margin:"14px 0",color:"#602e39"}}>{event.title}</h1><p style={{fontSize:18}}>Cher/Chère <strong>{data.invited_name}</strong>, nous serions honorés de vous accueillir.</p>{event.description&&<p style={{lineHeight:1.7,whiteSpace:"pre-wrap"}}>{event.description}</p>}<div style={{borderTop:"1px solid #e5d8c3",borderBottom:"1px solid #e5d8c3",padding:"20px 8px",margin:"24px 0",lineHeight:1.9}}><strong>{date}</strong><br/>À {time}{event.location&&<><br/><strong>{event.location}</strong></>}</div>{event.location&&<a href={"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(event.location)} target="_blank" rel="noreferrer" style={{display:"inline-block",margin:"0 0 14px",color:"#7c5134",fontWeight:800}}>Voir l’itinéraire</a>}<InvitationResponse token={token} initialStatus={data.status}/><p style={{fontSize:11,color:"#887b6c",marginTop:28}}>MAISON DE LA COMPASSION ET DE LA GRÂCE</p></div></article></main>;
}
