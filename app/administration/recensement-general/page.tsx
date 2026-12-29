import AdminNavigation from "@/components/AdminNavigation";
import GeneralCensusTable from "@/components/GeneralCensusTable";
import GeneralCensusInsights from "@/components/GeneralCensusInsights";
import GeneralCensusPeople from "@/components/GeneralCensusPeople";
import GeneralCensusExports from "@/components/GeneralCensusExports";
import {getMc2gAdminContext} from "@/lib/mc2g-admin-permissions";
export const metadata={title:"Recensement général MC2G | Administration"};
export const dynamic="force-dynamic";
export default async function GeneralCensusAdminPage(){
 const {supabase,profile,permissions}=await getMc2gAdminContext("general_census");
 const [{data:people,error:peopleError,count:peopleCount},{data:attendance,error:attendanceError,count:attendanceCount}]=await Promise.all([
  supabase.from("general_census").select("id,full_name,category,department,departments,residence,phone,birth_date,email,wants_contact,follow_up_status,follow_up_notes,first_visit_at,last_visit_at,created_at",{count:"exact"}).order("created_at",{ascending:false}).limit(2000),
  supabase.from("general_census_attendance").select("id,person_id,attendance_reason,detail,created_at,person:general_census!general_census_attendance_person_id_fkey(id,full_name,category,department,departments,residence,phone,birth_date,email,wants_contact,follow_up_status,follow_up_notes,first_visit_at,last_visit_at)").order("created_at",{ascending:false}).limit(2000)
 ]);
 const persons=people||[];
 const passages=(attendance||[]).map((row:any)=>({ ...row, person:Array.isArray(row.person)?(row.person[0]||null):(row.person||null) }));
 const members=persons.filter(x=>x.category==="member").length,visitors=persons.filter(x=>x.category==="visitor").length,passing=persons.filter(x=>x.category==="passing").length;
 const publicUrl="https://eglise-mc2g.vercel.app/recensement-general";
 const qr="https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=12&data="+encodeURIComponent(publicUrl);
 const card:React.CSSProperties={background:"#fff",border:"1px solid #e3ebe5",borderRadius:16,padding:18};
 return <main className="admin-census-page" style={{minHeight:"75vh",background:"#f2f7f3",padding:"28px 16px 55px"}}><div style={{maxWidth:1240,margin:"0 auto"}}><AdminNavigation role={profile?.role||"member"} current="/administration/recensement-general" permissions={permissions}/><a href="/administration" style={{color:"#17643a",fontWeight:800}}>← Tableau de bord</a><header style={{marginTop:18,background:"linear-gradient(120deg,#0b4328,#16834a)",color:"#fff",padding:26,borderRadius:20}}><p style={{fontSize:11,fontWeight:900,letterSpacing:2,margin:0}}>COMMUNAUTÉ MC2G</p><h1 style={{fontSize:"clamp(25px,4vw,36px)",margin:"10px 0"}}>Recensement général</h1><p style={{margin:0,color:"#e1f4e7"}}>Fiches personnelles uniques et historique de chaque passage · QR code permanent</p></header>
 <section style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:12,marginTop:18}}>{[["Personnes enregistrées",peopleCount??persons.length],["Membres",members],["Visiteurs",visitors],["De passage",passing],["Passages enregistrés",attendanceCount??passages.length]].map(([k,v])=><article key={String(k)} style={card}><span style={{color:"#65776b",fontSize:12}}>{k}</span><strong style={{display:"block",fontSize:30,color:"#126b3b",marginTop:8}}>{v}</strong></article>)}</section>
 {!peopleError&&<GeneralCensusInsights people={persons} attendances={passages}/>}
 {!peopleError&&!attendanceError&&<GeneralCensusExports people={persons} passages={passages}/>}
 <section style={{...card,display:"flex",gap:20,alignItems:"center",flexWrap:"wrap",marginTop:18}}><img src={qr} alt="QR code permanent de recensement MC2G" width="150" height="150"/><div style={{flex:1,minWidth:220}}><h2 style={{margin:"0 0 8px",color:"#183b2a"}}>QR code permanent de l’église</h2><p style={{color:"#64756a",fontSize:13}}>Ce QR code ouvre toujours le formulaire général. Imprimez-le et placez-le à l’accueil. Il ne change pas d’un culte à l’autre.</p><a href={publicUrl} target="_blank" rel="noreferrer" style={{color:"#16834a",fontWeight:800}}>Ouvrir le formulaire public →</a></div></section>
 {peopleError?<section style={{...card,color:"#b42318",marginTop:18}}><h2>Erreur de chargement des personnes</h2><p>{peopleError.message}</p></section>:<GeneralCensusPeople people={persons}/>}
 <section style={{...card,marginTop:18}}><h2 style={{margin:"0 0 8px",color:"#183b2a"}}>Historique des passages</h2><p style={{fontSize:12,color:"#718075",margin:"0 0 12px"}}>Chaque passage est relié à la fiche de la personne concernée.</p>{attendanceError?<p style={{color:"#b42318"}}>Erreur de chargement de l’historique : {attendanceError.message}</p>:passages.length===0?<p style={{color:"#64756a"}}>Aucun passage enregistré pour le moment.</p>:<GeneralCensusTable rows={passages}/>}<p style={{fontSize:11,color:"#718075",marginTop:12}}>Affichage limité aux 2 000 dernières fiches et aux 2 000 derniers passages chargés.</p></section>
 </div></main>;
}
