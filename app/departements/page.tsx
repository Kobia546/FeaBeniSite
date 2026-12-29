const departments = [
  { name: "Groupe musical", icon: "🎼", color: "#2459b5", summary: "Équipe dédiée à la musique et à l’accompagnement des temps de célébration.", mission: "Préparer et accompagner les moments de louange avec unité, discipline et excellence." },
  { name: "Service accueil", icon: "🤝", color: "#259e67", summary: "Accueil, orientation et accompagnement des personnes qui arrivent à l’église.", mission: "Recevoir chaque personne avec disponibilité, bienveillance et attention." },
  { name: "Service protocole", icon: "🎖️", color: "#8651c6", summary: "Organisation de l’accueil protocolaire et accompagnement lors des cultes et événements.", mission: "Veiller au bon déroulement des dispositions protocolaires avec ordre et discrétion." },
  { name: "Service communication", icon: "📢", color: "#e99b26", summary: "Communication des informations, annonces et activités de la MC2G.", mission: "Transmettre les informations de l’église de manière claire, cohérente et fidèle." },
  { name: "Corps pastorale", icon: "✝️", color: "#168d9a", summary: "Accompagnement spirituel et suivi pastoral de la communauté.", mission: "Veiller à la croissance spirituelle et accompagner les fidèles dans leur marche de foi." },
  { name: "Diacre", icon: "🙏", color: "#259e67", summary: "Service et assistance dans l’organisation pratique de la vie de l’église.", mission: "Servir l’assemblée avec disponibilité, intégrité et esprit d’équipe." },
  { name: "Ancien", icon: "🕊️", color: "#7b8d42", summary: "Accompagnement et soutien de la communauté dans la vie de l’église.", mission: "Contribuer à la stabilité, à l’encadrement et à l’édification de la communauté." },
  { name: "Diaconesse", icon: "🌷", color: "#c64c9d", summary: "Service, assistance et accompagnement au sein de la communauté.", mission: "Apporter une aide attentive et contribuer au service fraternel de l’église." },
  { name: "Dirigeante de culte", icon: "🎤", color: "#d18a27", summary: "Conduite et coordination des différentes séquences du culte.", mission: "Accompagner le déroulement du culte avec préparation, clarté et sens du service." },
  { name: "Intercession", icon: "🙌", color: "#8351d5", summary: "Prière, consécration et soutien spirituel des membres et des activités.", mission: "Porter les sujets de prière de l’église et soutenir les programmes dans la prière." },
];

export const metadata = { title: "Nos départements | MC2G", description: "Découvrez les dix départements officiels de la Maison Charismatique de la 2nde Gloire et leurs missions." };

export default function DepartementsPage() {
  return (
    <main style={{ minHeight: "70vh", background: "linear-gradient(180deg,#f4f7fc,#fff 420px)", padding: "44px 20px 70px" }}>
      <div style={{ maxWidth: 1160, margin: "0 auto" }}>
        <section style={{ background: "linear-gradient(120deg,#061943,#123d83 68%,#1b4e99)", borderRadius: 22, padding: "clamp(28px,5vw,54px)", color: "#fff", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", width: 270, height: 270, border: "1px solid #ffffff20", borderRadius: "50%", right: -50, top: -120, boxShadow: "0 0 0 35px #ffffff08,0 0 0 70px #ffffff06" }} />
          <p style={{ color: "#ffda59", fontSize: 11, fontWeight: 900, letterSpacing: 2, margin: "0 0 12px" }}>SERVIR · GRANDIR · BÂTIR ENSEMBLE</p>
          <h1 style={{ fontSize: "clamp(32px,5vw,48px)", lineHeight: 1.08, margin: 0, fontWeight: 900 }}>Les départements MC2G</h1>
          <p style={{ maxWidth: 680, color: "#dce7fb", fontSize: 15, lineHeight: 1.8, margin: "16px 0 0" }}>Chaque département contribue à la vie de notre maison et permet à chacun de mettre ses dons et ses talents au service de Dieu et de la communauté.</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 24 }}>
            <span style={{ background: "#ffffff18", border: "1px solid #ffffff30", borderRadius: 30, padding: "9px 14px", fontSize: 12, fontWeight: 800 }}>10 départements officiels</span>
            <span style={{ background: "#ffffff18", border: "1px solid #ffffff30", borderRadius: 30, padding: "9px 14px", fontSize: 12, fontWeight: 800 }}>Une même vision</span>
          </div>
        </section>
        <section style={{ marginTop: 34 }}>
          <div style={{ marginBottom: 18 }}>
            <p style={{ color: "#a47713", fontSize: 10, letterSpacing: 2, fontWeight: 900, margin: "0 0 6px" }}>NOS PÔLES DE SERVICE</p>
            <h2 style={{ color: "#102b5c", fontSize: 25, margin: 0 }}>Découvrir nos équipes</h2>
            <p style={{ color: "#718099", fontSize: 13, margin: "8px 0 0" }}>Découvrez la mission de chacun des dix départements officiels de la MC2G.</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,245px),1fr))", gap: 16 }}>
            {departments.map((department, index) => (
              <article key={department.name} style={{ background: "#fff", border: "1px solid #e1e8f3", borderRadius: 17, padding: 21, boxShadow: "0 7px 22px #09245a0a", display: "flex", flexDirection: "column", minHeight: 245 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                  <span style={{ width: 49, height: 49, borderRadius: 14, display: "grid", placeItems: "center", background: department.color + "16", color: department.color, fontSize: 25 }}>{department.icon}</span>
                  <span style={{ color: "#a4afc0", fontSize: 11, fontWeight: 800 }}>{String(index + 1).padStart(2, "0")}</span>
                </div>
                <h3 style={{ color: "#102b5c", fontSize: 18, margin: "17px 0 8px" }}>{department.name}</h3>
                <p style={{ color: "#65738c", fontSize: 13, lineHeight: 1.65, margin: 0 }}>{department.summary}</p>
                <div style={{ borderTop: "1px solid #edf1f6", marginTop: "auto", paddingTop: 13 }}>
                  <strong style={{ display: "block", color: department.color, fontSize: 11, marginBottom: 5 }}>NOTRE MISSION</strong>
                  <p style={{ color: "#718099", fontSize: 12, lineHeight: 1.6, margin: 0 }}>{department.mission}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
        <section style={{ marginTop: 30, padding: "24px clamp(18px,4vw,32px)", background: "#fff8e3", border: "1px solid #f3e3ad", borderRadius: 17, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 18 }}>
          <div><strong style={{ color: "#72520b", fontSize: 17 }}>Envie de servir dans un département ?</strong><p style={{ color: "#806b3d", fontSize: 13, margin: "6px 0 0" }}>Connectez-vous à votre espace membre pour vous rapprocher de l’équipe de l’église.</p></div>
          <a href="/connexion" style={{ display: "inline-flex", background: "#09245b", color: "#fff", borderRadius: 30, padding: "12px 18px", fontSize: 12, fontWeight: 900 }}>Accéder à mon espace →</a>
        </section>
      </div>
    </main>
  );
}
