export const metadata = {
  title: "Livres & œuvres du leader | MC2G",
  description: "Découvrez les livres, enseignements et œuvres du leader de la Maison Charismatique de la 2nde Gloire.",
};

export default function LeaderWorksPage() {
  return (
    <main className="leader-works-page" style={{maxWidth:1180,margin:"0 auto",padding:"clamp(30px,5vw,64px) 20px 70px"}}>
      <header style={{textAlign:"center",maxWidth:820,margin:"0 auto 34px"}}>
        <p className="mc-eyebrow">BIBLIOTHÈQUE DU LEADER</p>
        <h1 style={{fontSize:"clamp(30px,5vw,48px)",lineHeight:1.12,fontWeight:950,color:"#08245c",margin:"0 0 14px"}}>Livres & œuvres du leader</h1>
        <p style={{fontSize:16,lineHeight:1.75,color:"#687992",margin:0}}>Retrouvez dans cet espace les livres, publications et autres œuvres du leader de la MC2G. Les ressources seront présentées ici au fur et à mesure de leur mise à disposition.</p>
      </header>
      <section style={{maxWidth:900,margin:"0 auto",padding:"clamp(24px,4vw,42px)",background:"#fff",border:"1px solid #e3e9f2",borderRadius:22,boxShadow:"0 12px 34px rgba(13,39,82,.07)",textAlign:"center"}}>
        <div aria-hidden="true" style={{width:76,height:76,margin:"0 auto 18px",borderRadius:22,display:"grid",placeItems:"center",background:"linear-gradient(145deg,#fff4d2,#f4d77f)",color:"#8b6510",fontSize:36}}>▤</div>
        <h2 style={{fontSize:23,fontWeight:900,color:"#102b5c",margin:"0 0 10px"}}>La bibliothèque du leader se prépare</h2>
        <p style={{fontSize:14,lineHeight:1.7,color:"#687992",maxWidth:620,margin:"0 auto 22px"}}>Les livres et œuvres seront ajoutés dans cet espace avec leur couverture, leur présentation et, selon le format disponible, un lien de lecture ou de téléchargement.</p>
        <a href="/" style={{display:"inline-flex",alignItems:"center",justifyContent:"center",padding:"12px 20px",borderRadius:12,background:"#0b2b65",color:"#fff",fontSize:13,fontWeight:850}}>Retour à l’accueil</a>
      </section>
    </main>
  );
}
