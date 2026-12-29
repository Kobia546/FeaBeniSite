import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Témoignages | MC2G", description: "Découvrez les témoignages de foi de la communauté MC2G et partagez votre expérience." };

async function submitTestimony(formData: FormData) {
  "use server";
  const authorName = String(formData.get("author_name") || "").trim();
  const title = String(formData.get("title") || "").trim();
  const content = String(formData.get("content") || "").trim();
  const category = String(formData.get("category") || "Témoignage personnel");
  const anonymous = formData.get("anonymous") === "on";
  const consent = formData.get("consent") === "on";
  const categories = ["Guérison","Restauration","Délivrance","Bénédiction","Transformation","Témoignage personnel","Autre"];
  if ((!anonymous && authorName.length < 2) || authorName.length > 120 || title.length < 3 || title.length > 160 || content.length < 20 || content.length > 6000 || !categories.includes(category) || !consent) redirect("/temoignages?erreur=validation");
  const supabase = await createClient();
  const { error } = await supabase.from("church_testimonials").insert({ author_name: anonymous ? null : authorName, title, content, category, is_anonymous: anonymous, consent_publication: true, status: "pending" });
  if (error) redirect("/temoignages?erreur=envoi");
  redirect("/temoignages?envoye=1");
}

export default async function TestimonialsPage({searchParams}:{searchParams:Promise<{envoye?:string;erreur?:string}>}) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("church_testimonials").select("id,author_name,title,content,category,is_anonymous,published_at,created_at").eq("status","approved").order("published_at",{ascending:false}).limit(30);
  return <main style={{maxWidth:1050,margin:"0 auto",padding:"clamp(30px,5vw,64px) 20px 72px"}}>
    <header style={{textAlign:"center",maxWidth:760,margin:"0 auto 30px"}}><p className="mc-eyebrow">CE QUE DIEU ACCOMPLIT</p><h1 style={{fontSize:"clamp(32px,5vw,48px)",fontWeight:950,color:"#08245c",margin:"0 0 12px"}}>Témoignages</h1><p style={{color:"#687992",lineHeight:1.75}}>Les récits de foi et de transformation de notre communauté. Chaque témoignage est vérifié et validé par l’équipe MC2G avant sa publication.</p></header>
    {params.envoye==="1"&&<p role="status" className="panel" style={{padding:16,color:"#17633d"}}><strong>Votre témoignage a bien été transmis.</strong> Il sera publié après validation par l’administration.</p>}
    {params.erreur&&<p role="alert" className="panel" style={{padding:16,color:"#9b2c2c"}}>Vérifiez les champs obligatoires et votre autorisation de publication, puis réessayez.</p>}
    <section className="panel" style={{padding:"clamp(20px,4vw,32px)",borderRadius:18,margin:"24px 0"}}>
      <h2 style={{fontSize:23,fontWeight:900,color:"#102b5c",marginTop:0}}>Partager mon témoignage</h2>
      <form action={submitTestimony} style={{display:"grid",gap:14}}>
        <label style={fieldStyle}>Nom et prénoms <small>(facultatif si vous choisissez l’anonymat)</small><input name="author_name" maxLength={120} placeholder="Votre nom" style={inputStyle}/></label>
        <label style={fieldStyle}>Catégorie<select name="category" style={inputStyle}>{["Témoignage personnel","Guérison","Restauration","Délivrance","Bénédiction","Transformation","Autre"].map(x=><option key={x}>{x}</option>)}</select></label>
        <label style={fieldStyle}>Titre<input name="title" required minLength={3} maxLength={160} style={inputStyle} placeholder="Résumez votre témoignage"/></label>
        <label style={fieldStyle}>Votre témoignage<textarea name="content" required minLength={20} maxLength={6000} rows={6} style={inputStyle} placeholder="Racontez ce que vous souhaitez partager…"/></label>
        <label style={{display:"flex",gap:10,alignItems:"flex-start",color:"#40516b"}}><input type="checkbox" name="anonymous" style={{marginTop:4}}/><span>Je souhaite que mon témoignage soit publié anonymement.</span></label>
        <label style={{display:"flex",gap:10,alignItems:"flex-start",color:"#40516b"}}><input type="checkbox" name="consent" required style={{marginTop:4}}/><span>J’autorise la MC2G à publier ce témoignage après validation par l’administration. Je comprends qu’il ne sera pas publié automatiquement.</span></label>
        <button type="submit" style={buttonStyle}>Envoyer mon témoignage →</button>
      </form>
    </section>
    <h2 style={{fontSize:25,fontWeight:900,color:"#102b5c",margin:"34px 0 16px"}}>Témoignages publiés</h2>
    {!data?.length?<p className="panel" style={{padding:20,color:"#687992"}}>Les témoignages validés apparaîtront ici. Soyez le premier à partager votre expérience.</p>:<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))",gap:14}}>{data.map(t=><article key={t.id} className="panel" style={{padding:22,borderRadius:16}}><span style={{fontSize:11,fontWeight:850,color:"#9a6b00",textTransform:"uppercase"}}>{t.category}</span><h3 style={{fontSize:19,fontWeight:900,color:"#102b5c"}}>{t.title}</h3><p style={{whiteSpace:"pre-wrap",lineHeight:1.7,color:"#40516b"}}>{t.content}</p><small style={{color:"#7b8799"}}>{t.is_anonymous?"Témoignage anonyme":t.author_name||"Membre de la communauté"} · {new Intl.DateTimeFormat("fr-FR",{dateStyle:"medium",timeZone:"Africa/Abidjan"}).format(new Date(t.published_at||t.created_at))}</small></article>)}</div>}
    <div style={{display:"flex",gap:12,flexWrap:"wrap",justifyContent:"center",marginTop:30}}><a href="/nouveaux-visiteurs" style={buttonLink}>Vous nous rendez visite ?</a><a href="/accompagnement-pastoral" style={buttonLink}>Besoin d’un accompagnement ?</a></div>
  </main>;
}
const fieldStyle:React.CSSProperties={display:"grid",gap:7,fontWeight:800,color:"#243957"};
const inputStyle:React.CSSProperties={width:"100%",padding:12,border:"1px solid #d8e0ec",borderRadius:10,background:"#fff",font:"inherit"};
const buttonStyle:React.CSSProperties={padding:"13px 18px",border:0,borderRadius:10,background:"#102f70",color:"#fff",fontWeight:900,cursor:"pointer"};
const buttonLink:React.CSSProperties={padding:"12px 16px",borderRadius:10,background:"#edf3fc",color:"#12366f",fontWeight:850,textDecoration:"none"};
