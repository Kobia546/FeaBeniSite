export const metadata = { title: "Mon espace membre | MC2G" };

export default function EspaceMembrePage() {
  return (
    <main className="wrap" style={{ maxWidth: 980, margin: "0 auto", padding: "56px 20px 76px" }}>
      <section style={{ textAlign: "center", maxWidth: 720, margin: "0 auto" }}>
        <p className="mc-eyebrow">MC2G · ÉGLISE EN LIGNE</p>
        <h1 style={{ color: "#08245c", fontSize: "clamp(30px, 5vw, 44px)", fontWeight: 900, marginTop: 10 }}>Mon espace membre</h1>
        <p style={{ color: "#64748b", fontSize: 17, lineHeight: 1.7, marginTop: 14 }}>Bienvenue dans votre espace communautaire. Choisissez l’action correspondant à votre situation.</p>
      </section>
      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: 22, maxWidth: 760, margin: "36px auto 0" }}>
        <article className="panel" style={{ padding: 30, textAlign: "center", borderRadius: 18 }}>
          <div aria-hidden="true" style={{ fontSize: 38 }}>♟</div>
          <h2 style={{ color: "#10234e", fontSize: 23, fontWeight: 850, marginTop: 12 }}>J’ai déjà un compte</h2>
          <p style={{ color: "#64748b", lineHeight: 1.6, margin: "10px 0 22px" }}>Accédez à votre espace personnel et retrouvez vos informations de membre.</p>
          <a href="/connexion" className="mc-member-btn" style={{ display: "inline-flex", justifyContent: "center", width: "100%", maxWidth: 280 }}>Se connecter</a>
        </article>
        <article className="panel" style={{ padding: 30, textAlign: "center", borderRadius: 18 }}>
          <div aria-hidden="true" style={{ fontSize: 38 }}>✦</div>
          <h2 style={{ color: "#10234e", fontSize: 23, fontWeight: 850, marginTop: 12 }}>Je souhaite devenir membre</h2>
          <p style={{ color: "#64748b", lineHeight: 1.6, margin: "10px 0 22px" }}>Vous n’avez pas encore de compte ? Créez votre espace et rejoignez la communauté MC2G.</p>
          <a href="/inscription" className="mc-member-btn" style={{ display: "inline-flex", justifyContent: "center", width: "100%", maxWidth: 280 }}>S’inscrire</a>
        </article>
      </section>
    </main>
  );
}
