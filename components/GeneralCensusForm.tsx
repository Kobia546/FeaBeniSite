"use client";

import {useState} from "react";
import {createClient} from "@/lib/supabase/client";

type Category="member"|"new_convert"|"new_visitor"|"regular_visitor"|"responsible"|"pastor";
type Reason="culte"|"programme"|"formation"|"seminaire"|"rendez_vous_prophete";
type LookupState="initial"|"new"|"existing"|"complete_profile"|"confirm_name"|"confirm_phone";
const departments=["Groupe musical","service accueil","service protocole","service communication","corps pastorale","Diacre","ancien","Diaconesse","dirigeante de culte","intercession"];
const reasons:{value:Reason;label:string}[]=[
 {value:"culte",label:"Culte"},{value:"programme",label:"Programme"},{value:"formation",label:"Formation"},{value:"seminaire",label:"Séminaire"},{value:"rendez_vous_prophete",label:"Rendez-vous avec le Prophète"},
];

export default function GeneralCensusForm(){
 const [category,setCategory]=useState<Category>("member");
 const [reason,setReason]=useState<Reason>("culte");
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 const [done,setDone]=useState(false);
 const [fullName,setFullName]=useState("");
 const [lookup,setLookup]=useState<LookupState>("initial");
 const [matchedName,setMatchedName]=useState("");
 const [matchMode,setMatchMode]=useState<"both"|"name"|"phone">("both");
 const [selectedDepartments,setSelectedDepartments]=useState<string[]>([]);
 const [missingEmail,setMissingEmail]=useState(false);
 const [missingBirthDate,setMissingBirthDate]=useState(false);
 const [missingDepartments,setMissingDepartments]=useState(false);
 const [departmentAffiliation,setDepartmentAffiliation]=useState<""|"yes"|"no">("");
 const [residence,setResidence]=useState("");
 const [phone,setPhone]=useState("");
 const [gender,setGender]=useState<"Femme"|"Masculin">("Femme");
 const [country,setCountry]=useState("Côte d'Ivoire");
 const [birthDate,setBirthDate]=useState("");
 const [email,setEmail]=useState("");
 const [detail,setDetail]=useState("");
 const needsDetail=reason==="programme"||reason==="formation"||reason==="seminaire";
 const isInternal=["member","responsible","pastor"].includes(category);

 async function findPerson(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setBusy(true);setMessage("");setLookup("initial");
  const {data,error}=await createClient().rpc("mc2g_find_general_census_person",{p_full_name:fullName.trim(),p_phone:phone.trim()});
  setBusy(false);
  if(error){setMessage("La recherche n’a pas abouti. Réessayez ou adressez-vous à l’accueil.");return;}
  const setMissing=(row:any)=>{setMissingEmail(Boolean(row?.missing_email));setMissingBirthDate(Boolean(row?.missing_birth_date));setMissingDepartments(Boolean(row?.missing_departments));setDepartmentAffiliation("");setSelectedDepartments([]);};
  if(data?.status==="both_match"){setMissing(data);setMatchMode("both");setLookup(data.missing_email||data.missing_birth_date||data.missing_departments?"complete_profile":"existing");return;}
  if(data?.status==="confirm_name"||data?.status==="confirm_phone"){setMissing(data);setMatchedName(data.matched_name||"");setMatchMode(data.status==="confirm_name"?"name":"phone");setLookup(data.status);return;}
  if(data?.status==="conflict"){setMessage("Le nom et le numéro correspondent à deux fiches différentes. Adressez-vous à l’accueil pour vérifier votre identité.");return;}
  if(data?.status==="ambiguous"){setMessage("Plusieurs fiches portent ce même nom. Pour éviter d’enregistrer la présence sur la mauvaise fiche, adressez-vous à l’accueil.");return;}
  if(data?.status==="not_found"){setLookup("new");return;}
  setMessage("Réponse de recherche non reconnue. Adressez-vous à l’accueil.");
 }

 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setBusy(true);setMessage("");
  const supabase=createClient();
  const isExisting=lookup==="existing"||lookup==="complete_profile";
  const departmentsToSave=missingDepartments?(departmentAffiliation==="yes"?selectedDepartments:departmentAffiliation==="no"?[]:null):null;
  if(lookup==="complete_profile"&&((missingEmail&&!email.trim())||(missingBirthDate&&!birthDate)||(missingDepartments&&(!departmentAffiliation||(departmentAffiliation==="yes"&&!selectedDepartments.length))))){setBusy(false);setMessage("Veuillez compléter les informations manquantes avant de continuer.");return;}
  const result=isExisting
   ? await supabase.rpc("mc2g_register_existing_census_attendance_with_profile",{p_full_name:fullName.trim(),p_phone:phone.trim(),p_attendance_reason:reason,p_detail:needsDetail?detail.trim():null,p_confirmed_match:matchMode,p_email:missingEmail?email.trim():null,p_birth_date:missingBirthDate?birthDate||null:null,p_departments:departmentsToSave})
   : await supabase.rpc("mc2g_register_general_census",{
      p_full_name:fullName.trim(),p_category:category,
      p_department:isInternal?(selectedDepartments[0]||null):null,
      p_departments:isInternal?selectedDepartments:[],
      p_residence:residence.trim(),p_phone:phone.trim(),
      p_attendance_reason:reason,p_gender:gender,p_country:country.trim(),p_detail:needsDetail?detail.trim():null,
      p_birth_date:birthDate,p_email:email.trim(),p_wants_contact:true
     });
  setBusy(false);
  if(result.error){setMessage(result.error.message?.includes("Plusieurs fiches")?"Plusieurs fiches portent ce même nom. Adressez-vous à l’accueil.":"L’enregistrement n’a pas abouti. Vérifiez les informations et réessayez.");return;}
  setDone(true);
 }

 function reset(){
  setDone(false);setFullName("");setPhone("");setMatchedName("");setMatchMode("both");setLookup("initial");setSelectedDepartments([]);setMissingEmail(false);setMissingBirthDate(false);setMissingDepartments(false);setDepartmentAffiliation("");setResidence("");setPhone("");setGender("Femme");setCountry("Côte d'Ivoire");setBirthDate("");setEmail("");setDetail("");setCategory("member");setReason("culte");setMessage("");
 }

 if(done)return <section role="status" style={{textAlign:"center",padding:"28px 12px"}}><div style={{fontSize:42,color:"#17643a"}}>✓</div><h2 style={{color:"#17643a"}}>Présence enregistrée</h2><p>Votre passage du jour a été ajouté à votre historique. Que Dieu vous bénisse.</p><button type="button" onClick={reset} style={button}>Enregistrer une autre présence</button></section>;

 return <div style={{display:"grid",gap:15}}>
  <form onSubmit={findPerson} style={{display:"grid",gap:12}}>
   <label style={label}>Nom et prénoms *<input required minLength={2} maxLength={160} value={fullName} onChange={e=>{setFullName(e.target.value.toLocaleUpperCase("fr-FR"));setLookup("initial");setMessage("");}} autoComplete="name" style={input} placeholder="Saisissez vos nom et prénoms"/></label>
   <label style={label}>Numéro de téléphone *<input required type="tel" value={phone} onChange={e=>{setPhone(e.target.value);setLookup("initial");setMessage("");}} autoComplete="tel" style={input} placeholder="Ex. 07 00 00 00 00"/></label>
   <p style={{fontSize:12,color:"#64756a",margin:0}}>La recherche utilise votre nom et votre numéro de téléphone. Si votre nom est mal orthographié ou inversé, le téléphone permettra de retrouver votre fiche.</p>
   <button disabled={busy} type="submit" style={{...button,opacity:busy?.65:1}}>{busy?"Recherche…":"Continuer"}</button>
  </form>

  {(lookup==="confirm_name"||lookup==="confirm_phone")&&<section style={{display:"grid",gap:12,border:"1px solid #d7c48a",background:"#fffaf0",borderRadius:14,padding:16}}>
   <p style={{margin:0,fontWeight:800,color:"#76520b"}}>{lookup==="confirm_name"?"Ce nom existe déjà dans la base, mais le numéro saisi est différent ou n’est pas enregistré.":"Ce numéro existe déjà dans la base et est rattaché au nom suivant :"}</p>
   <p style={{margin:0,fontSize:18,fontWeight:850,color:"#214b31"}}>{matchedName}</p>
   <p style={{margin:0,color:"#51452d"}}>Est-ce bien vous ?</p>
   <div style={{display:"flex",gap:10}}>
    <button type="button" disabled={busy} onClick={()=>setLookup(missingEmail||missingBirthDate||missingDepartments?"complete_profile":"existing")} style={{...button,flex:1}}>Oui</button>
    <button type="button" disabled={busy} onClick={()=>setLookup("new")} style={{...button,flex:1,background:"#59665d"}}>Non</button>
   </div>
  </section>}
  {(lookup==="existing"||lookup==="complete_profile")&&<form onSubmit={submit} style={{display:"grid",gap:15,border:"1px solid #b8dec4",background:"#f3faf5",borderRadius:14,padding:16}}>
   <p style={{margin:0,color:"#17643a",fontWeight:800}}>{lookup==="complete_profile"?"Votre fiche existe déjà. Certaines informations sont manquantes : veuillez les compléter avant de valider votre présence.":"Votre nom figure déjà dans la base de recensement. Renseignez uniquement votre présence du jour."}</p>
   {lookup==="complete_profile"&&<>
    {missingEmail&&<label style={label}>Adresse e-mail *<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} style={input} placeholder="exemple@domaine.com"/></label>}
    {missingBirthDate&&<label style={label}>Date de naissance *<input required type="date" value={birthDate} onChange={e=>setBirthDate(e.target.value)} style={input}/></label>}
    {missingDepartments&&<fieldset style={{...fieldSet,display:"grid",gap:9}}><legend style={legend}>Appartenez-vous à un ou plusieurs départements ? *</legend>
     <label style={{display:"flex",gap:9,alignItems:"center"}}><input type="radio" name="departmentAffiliation" required checked={departmentAffiliation==="yes"} onChange={()=>setDepartmentAffiliation("yes")}/>Oui</label>
     <label style={{display:"flex",gap:9,alignItems:"center"}}><input type="radio" name="departmentAffiliation" required checked={departmentAffiliation==="no"} onChange={()=>{setDepartmentAffiliation("no");setSelectedDepartments([]);}}/>Non, aucun département</label>
     {departmentAffiliation==="yes"&&departments.map(d=><label key={d} style={{display:"flex",gap:9,alignItems:"center"}}><input type="checkbox" checked={selectedDepartments.includes(d)} onChange={e=>setSelectedDepartments(current=>e.target.checked?[...current,d]:current.filter(x=>x!==d))}/>{d}</label>)}
    </fieldset>}
   </>}
   <label style={label}>Pour quelle raison êtes-vous présent(e) aujourd’hui ? *<select required value={reason} onChange={e=>{setReason(e.target.value as Reason);setDetail("");}} style={input}>{reasons.map(r=><option key={r.value} value={r.value}>{r.label}</option>)}</select></label>
   {needsDetail&&<label style={label}>{reason==="programme"?"Nom du programme *":reason==="formation"?"Nom de la formation *":"Thème du séminaire *"}<input required value={detail} onChange={e=>setDetail(e.target.value)} style={input} placeholder="Précisez le motif"/></label>}
   {message&&<p role="alert" style={{color:"#b42318",margin:0}}>{message}</p>}
   <button disabled={busy} type="submit" style={{...button,opacity:busy?.65:1}}>{busy?"Enregistrement…":"Valider mon passage"}</button>
  </form>}

  {lookup==="new"&&<form onSubmit={submit} style={{display:"grid",gap:15,border:"1px solid #e3ebe5",borderRadius:14,padding:16}}>
   <p style={{margin:0,color:"#9a5a12",fontWeight:800}}>Votre nom n’a pas été trouvé. Veuillez compléter votre fiche de recensement.</p>
   <fieldset style={fieldSet}><legend style={legend}>Quel est votre statut au sein de la MC2G ? *</legend><div style={{display:"grid",gap:10}}>
    {([{value:"member",label:"Membre de la MC2G"},{value:"new_convert",label:"Nouveau converti"},{value:"new_visitor",label:"Nouveau visiteur"},{value:"regular_visitor",label:"Visiteur régulier"},{value:"responsible",label:"Responsable"},{value:"pastor",label:"Pasteur MC2G"}] as const).map(x=><label key={x.value} style={{display:"flex",gap:9,alignItems:"center"}}><input type="radio" name="category" required checked={category===x.value} onChange={()=>setCategory(x.value)}/>{x.label}</label>)}
   </div></fieldset>
   {isInternal&&<fieldset style={{...fieldSet,display:"grid",gap:9}}><legend style={legend}>Département(s) d’appartenance (facultatif)</legend><p style={{fontSize:12,color:"#64756a",margin:0}}>Si vous appartenez à un ou plusieurs départements, sélectionnez-les.</p>{departments.map(d=><label key={d} style={{display:"flex",gap:9,alignItems:"center"}}><input type="checkbox" checked={selectedDepartments.includes(d)} onChange={e=>setSelectedDepartments(current=>e.target.checked?[...current,d]:current.filter(x=>x!==d))}/>{d}</label>)}</fieldset>}
   <label style={label}>Sexe *<select required value={gender} onChange={e=>setGender(e.target.value as "Femme"|"Masculin")} style={input}><option value="Femme">Féminin</option><option value="Masculin">Masculin</option></select></label>
   <label style={label}>Pays *<input required type="text" maxLength={100} value={country} onChange={e=>setCountry(e.target.value)} style={input} placeholder="Saisissez votre pays"/></label>
   <label style={label}>Lieu de résidence *<input required value={residence} onChange={e=>setResidence(e.target.value)} style={input} placeholder="Votre lieu de résidence"/></label>
   <label style={label}>Date de naissance *<input required type="date" value={birthDate} onChange={e=>setBirthDate(e.target.value)} style={input}/></label>
   <label style={label}>Adresse e-mail *<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} style={input} placeholder="exemple@domaine.com"/></label>
   <label style={label}>Numéro de téléphone *<input required type="tel" value={phone} onChange={e=>setPhone(e.target.value)} style={input} placeholder="Votre contact"/></label>
   <label style={label}>Pour quelle raison êtes-vous présent(e) aujourd’hui ? *<select required value={reason} onChange={e=>{setReason(e.target.value as Reason);setDetail("");}} style={input}>{reasons.map(r=><option key={r.value} value={r.value}>{r.label}</option>)}</select></label>
   {needsDetail&&<label style={label}>{reason==="programme"?"Nom du programme *":reason==="formation"?"Nom de la formation *":"Thème du séminaire *"}<input required value={detail} onChange={e=>setDetail(e.target.value)} style={input} placeholder="Précisez le motif"/></label>}
   {message&&<p role="alert" style={{color:"#b42318",margin:0}}>{message}</p>}
   <button disabled={busy} type="submit" style={{...button,opacity:busy?.65:1}}>{busy?"Enregistrement…":"Valider mon recensement"}</button>
   <p style={{fontSize:11,color:"#64756a",margin:0}}>En validant ce formulaire, vous confirmez que l’équipe MC2G peut utiliser vos coordonnées pour vous contacter.</p>
  </form>}
  {message&&lookup==="initial"&&<p role="alert" style={{color:"#b42318",margin:0}}>{message}</p>}
 </div>;
}
const label:React.CSSProperties={display:"grid",gap:7,fontWeight:750,color:"#214b31",fontSize:14};
const input:React.CSSProperties={width:"100%",padding:"12px 13px",border:"1px solid #cbd9ce",borderRadius:10,background:"#fff",color:"#173d28",fontSize:15};
const button:React.CSSProperties={border:0,borderRadius:12,padding:"14px 18px",background:"#17643a",color:"#fff",fontWeight:850,fontSize:15,cursor:"pointer"};
const fieldSet:React.CSSProperties={border:"1px solid #dce9df",borderRadius:12,padding:14};
const legend:React.CSSProperties={fontWeight:800,color:"#214b31"};
