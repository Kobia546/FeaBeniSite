import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Parcours de baptême | MC2G",
  description: "Suivez le parcours de préparation au baptême à distance au sein de la MC2G.",
};

export default async function BaptismPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/connexion?redirect=/bapteme");
  }

  const { data: card } = await supabase
    .from("membership_cards")
    .select("card_number,status")
    .eq("user_id", user.id)
    .maybeSingle();

  const isActiveMember = card?.status === "active";
  const phone = "2250708170217";
  const message = encodeURIComponent("Bonjour, je suis membre de la MC2G et je souhaite m’inscrire au parcours de préparation au baptême à distance.");
  const whatsappUrl = "https://wa.me/" + phone + "?text=" + message;

  return (
    <main style={{maxWidth:1050,margin:"0 auto",padding:"clamp(30px,5vw,64px) 20px 72px"}}>
      <header style={{textAlign:"center",maxWidth:780,margin:"0 auto 30px"}}>
        <p className="mc-eyebrow">VIE SPIRITUELLE · MC2G</p>
        <h1 style={{fontSize:"clamp(32px,5vw,48px)",lineHeight:1.1,fontWeight:950,color:"#08245c",margin:"0 0 14px"}}>Parcours de baptême</h1>
        <p style={{fontSize:16,lineHeight:1.75,color:"#687992",margin:0}}>Préparez-vous au baptême en suivant un accompagnement et des cours à distance, puis prenez part à la célébration du baptême organisée par la MC2G.</p>
      </header>

      {!isActiveMember ? (
        <section className="panel" style={{maxWidth:760,margin:"0 auto",padding:"clamp(24px,4vw,38px)",borderRadius:20,textAlign:"center"}}>
          <div style={{fontSize:38,marginBottom:12}}>🔒</div>
          <h2 style={{fontSize:23,fontWeight:900,color:"#102b5c",margin:"0 0 10px"}}>Réservé aux membres actifs de la MC2G</h2>
          <p style={{color:"#687992",lineHeight:1.7}}>La participation au parcours de baptême est réservée aux personnes ayant une adhésion active à la MC2G. Connectez-vous avec le compte associé à votre carte de membre active ou rapprochez-vous de l’église pour finaliser votre adhésion.</p>
          {card?.status && <p style={{fontSize:13,fontWeight:800,color:"#9a6514"}}>Statut actuel de votre carte : {card.status === "suspended" ? "suspendue" : card.status === "replaced" ? "remplacée" : card.status}</p>}
          <a href="/mon-espace" className="mc-member-btn" style={{display:"inline-flex",marginTop:10}}>Consulter mon espace membre →</a>
        </section>
      ) : (
        <div style={{display:"grid",gap:18}}>
          <section style={{padding:"clamp(22px,4vw,34px)",borderRadius:20,background:"linear-gradient(125deg,#08245c,#174b91)",color:"#fff",boxShadow:"0 14px 34px rgba(8,36,92,.16)"}}>
            <p style={{fontSize:11,fontWeight:900,letterSpacing:1.4,color:"#f5d77e",margin:"0 0 8px"}}>ACCÈS MEMBRE CONFIRMÉ · {card.card_number}</p>
            <h2 style={{fontSize:25,fontWeight:900,margin:"0 0 10px"}}>Votre préparation au baptême commence ici</h2>
            <p style={{lineHeight:1.75,color:"#e4edff",margin:0}}>Le parcours est conçu pour vous permettre de suivre les cours à distance et d’échanger avec l’équipe d’accompagnement avant votre baptême. Les modalités et les prochaines étapes vous seront communiquées lors de votre prise de contact.</p>
          </section>
          <section className="panel" style={{padding:"clamp(22px,4vw,34px)",borderRadius:18}}>
            <h2 style={{fontSize:21,fontWeight:900,color:"#102b5c",margin:"0 0 16px"}}>Les étapes du parcours</h2>
            <ol style={{paddingLeft:22,margin:0,display:"grid",gap:14,color:"#40516b",lineHeight:1.65}}>
              <li><strong style={{color:"#102b5c"}}>Inscription au parcours</strong><br/>Prenez contact avec l’équipe MC2G pour manifester votre souhait de suivre la préparation.</li>
              <li><strong style={{color:"#102b5c"}}>Cours de baptême à distance</strong><br/>Suivez les enseignements et les échanges de préparation selon les modalités communiquées par l’équipe.</li>
              <li><strong style={{color:"#102b5c"}}>Accompagnement et validation</strong><br/>L’équipe vous accompagne et vous indique les étapes à finaliser avant la célébration.</li>
              <li><strong style={{color:"#102b5c"}}>Célébration du baptême</strong><br/>Après la préparation, vous serez orienté vers une date et les modalités pratiques du baptême.</li>
            </ol>
          </section>
          <section style={{textAlign:"center",padding:"24px",border:"1px solid #e4eaf3",borderRadius:18,background:"#fff"}}>
            <h2 style={{fontSize:20,fontWeight:900,color:"#102b5c",margin:"0 0 8px"}}>Demander mon inscription</h2>
            <p style={{color:"#687992",lineHeight:1.65,margin:"0 auto 18px",maxWidth:620}}>Contactez l’équipe MC2G pour recevoir les informations relatives aux cours à distance et à la suite du parcours.</p>
            <a href={whatsappUrl} target="_blank" rel="noreferrer" style={{display:"inline-flex",alignItems:"center",justifyContent:"center",padding:"13px 22px",borderRadius:12,background:"#0b6b43",color:"#fff",fontWeight:850}}>Contacter l’équipe sur WhatsApp →</a>
          </section>
        </div>
      )}
    </main>
  );
}
