export const metadata = {
  title: "Réseaux sociaux | MC2G",
  description: "Retrouvez la MC2G sur Facebook, YouTube et TikTok.",
};

const networks = [
  { name: "Facebook", description: "Suivez les actualités et les publications de la MC2G.", href: "https://www.facebook.com/maisoncharismatiquedeladeuxiemegloire/", color: "#1877F2", icon: "facebook" },
  { name: "YouTube", description: "Retrouvez les cultes, enseignements et émissions MC2G.", href: "https://www.youtube.com/@charismatictvofficiel9636", color: "#FF0033", icon: "youtube" },
  { name: "TikTok", description: "Suivez les vidéos et les moments forts de la communauté.", href: "https://www.tiktok.com/@fea_benidedieu_officiel", color: "#111111", icon: "tiktok" },
];

function NetworkLogo({ type }: { type: string }) {
  if (type === "facebook") return (
    <svg viewBox="0 0 64 64" width="54" height="54" aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="#1877F2" />
      <path fill="#fff" d="M36.5 55V35.2h6.7l1-7.7h-7.7v-4.9c0-2.2.6-3.7 3.9-3.7h4.1V12c-.7-.1-3.1-.3-5.9-.3-5.9 0-10 3.6-10 10.3v5.5h-6.7v7.7h6.7V55z" />
    </svg>
  );
  if (type === "youtube") return (
    <svg viewBox="0 0 64 64" width="58" height="54" aria-hidden="true">
      <rect x="5" y="13" width="54" height="38" rx="11" fill="#FF0033" />
      <path d="M27 23.5v17L42 32z" fill="#fff" />
    </svg>
  );
  return (
    <svg viewBox="0 0 64 64" width="54" height="54" aria-hidden="true">
      <path d="M37 8c1.2 8.2 5.8 12.7 13.5 13.2v9.1c-5.1.2-9.5-1.4-13.5-4.4v17.2c0 9.2-6.8 15-15.2 14.2-7.5-.7-12.5-6.8-11.7-14.1.8-7.2 7.1-12.1 15.1-11.2v9.3c-3.7-1.1-6.7.6-7.1 3.5-.4 2.8 1.5 5.2 4.4 5.4 3.1.2 5-1.9 5-5.5V8z" fill="#25F4EE" transform="translate(-2 1)" />
      <path d="M40 7c1.2 8.2 5.8 12.7 13.5 13.2v9.1c-5.1.2-9.5-1.4-13.5-4.4v17.2c0 9.2-6.8 15-15.2 14.2-7.5-.7-12.5-6.8-11.7-14.1.8-7.2 7.1-12.1 15.1-11.2v9.3c-3.7-1.1-6.7.6-7.1 3.5-.4 2.8 1.5 5.2 4.4 5.4 3.1.2 5-1.9 5-5.5V7z" fill="#FE2C55" transform="translate(2 1)" />
      <path d="M38 7c1.2 8.2 5.8 12.7 13.5 13.2v9.1c-5.1.2-9.5-1.4-13.5-4.4v17.2c0 9.2-6.8 15-15.2 14.2-7.5-.7-12.5-6.8-11.7-14.1.8-7.2 7.1-12.1 15.1-11.2v9.3c-3.7-1.1-6.7.6-7.1 3.5-.4 2.8 1.5 5.2 4.4 5.4 3.1.2 5-1.9 5-5.5V7z" fill="#fff" />
    </svg>
  );
}

export default function SocialNetworksPage() {
  return (
    <main style={{ maxWidth: 920, margin: "0 auto", padding: "clamp(36px,6vw,72px) 20px 80px" }}>
      <header style={{ textAlign: "center", marginBottom: 34 }}>
        <p className="mc-eyebrow">RESTONS CONNECTÉS</p>
        <h1 style={{ color: "#08245c", fontSize: "clamp(30px,5vw,44px)", fontWeight: 950, margin: "8px 0 12px" }}>Réseaux sociaux MC2G</h1>
        <p className="muted" style={{ maxWidth: 620, margin: "0 auto", lineHeight: 1.7 }}>Choisissez la plateforme sur laquelle vous souhaitez retrouver la Maison Charismatique de la 2nde Gloire.</p>
      </header>
      <section aria-label="Choisir un réseau social" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 20 }}>
        {networks.map(network => (
          <a key={network.name} href={network.href} target="_blank" rel="noreferrer" style={{ minHeight: 205, padding: 25, border: "1px solid #e2d6bb", borderRadius: 20, background: "linear-gradient(160deg,#fffefa,#f8f5ed)", boxShadow: "0 9px 25px rgba(7,23,47,.08)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", textDecoration: "none", color: "#102b5c", gap: 13, transition: "transform .2s ease, box-shadow .2s ease" }}>
            <span style={{ width: 68, height: 68, borderRadius: 20, display: "grid", placeItems: "center", background: "#fff", boxShadow: "0 5px 15px rgba(7,23,47,.09)" }}><NetworkLogo type={network.icon} /></span>
            <strong style={{ fontSize: 21, fontWeight: 900 }}>{network.name}</strong>
            <span style={{ color: "#687992", fontSize: 13, lineHeight: 1.5 }}>{network.description}</span>
            <span style={{ color: network.color, fontSize: 13, fontWeight: 850 }}>Ouvrir {network.name} ↗</span>
          </a>
        ))}
      </section>
    </main>
  );
}
