export const metadata = { title: "Nous trouver | MC2G", description: "Localisez la Maison Charismatique de la 2nde Gloire et obtenez votre itinéraire." };

const churchMapUrl = "https://maps.app.goo.gl/MuCaFps3gRHP2mDZ7?g_st=ic";
const directionsUrl = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(churchMapUrl);

export default function FindChurchPage() {
  return (
    <div className="wrap" style={{ maxWidth: 1100, margin: "0 auto", padding: "clamp(22px,5vw,48px) 16px 60px" }}>
      <section style={{ background: "linear-gradient(135deg,#071b49,#173c70)", color: "#fff", borderRadius: 22, padding: "clamp(22px,4vw,38px)", boxShadow: "0 14px 34px #071b4925" }}>
        <p style={{ color: "#f2d58c", fontSize: 11, fontWeight: 900, letterSpacing: 2, margin: "0 0 10px" }}>VOTRE ÉGLISE VOUS ACCUEILLE</p>
        <h1 style={{ fontFamily: "var(--font-playfair),Georgia,serif", fontSize: "clamp(27px,5vw,42px)", lineHeight: 1.12, margin: "0 0 12px" }}>Nous trouver</h1>
        <h2 style={{ fontFamily: "var(--font-cinzel),Georgia,serif", fontSize: "clamp(15px,2.5vw,20px)", color: "#f2d58c", margin: "0 0 12px" }}>MAISON CHARISMATIQUE DE LA 2NDE GLOIRE</h2>
        <p style={{ maxWidth: 680, color: "#e1e9f7", lineHeight: 1.7, margin: 0 }}>Retrouvez facilement le chemin de notre assemblée. Ouvrez la carte ou lancez directement votre itinéraire depuis votre position.</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 24 }}>
          <a href={directionsUrl} target="_blank" rel="noreferrer" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: 48, padding: "0 20px", borderRadius: 999, background: "linear-gradient(135deg,#f2d58c,#c99b3d)", color: "#102448", fontWeight: 900 }}>↗ Obtenir l’itinéraire</a>
          <a href={churchMapUrl} target="_blank" rel="noreferrer" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: 48, padding: "0 20px", borderRadius: 999, border: "1px solid #f2d58c", color: "#fff", fontWeight: 800 }}>Ouvrir dans Google Maps</a>
        </div>
      </section>
      <section style={{ marginTop: 22, overflow: "hidden", borderRadius: 18, border: "1px solid #dce4f0", background: "#fff", boxShadow: "0 8px 26px #071b4910" }}>
        <div style={{ padding: "15px 18px", color: "#102b5c", fontWeight: 900 }}>📍 Position de l’église</div>
        <iframe title="Carte Google Maps — position de la MC2G" src={"https://www.google.com/maps?output=embed&q=" + encodeURIComponent(churchMapUrl)} width="100%" height="480" style={{ border: 0, width: "100%", display: "block" }} loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" />
        <div style={{ padding: "13px 18px", color: "#64748b", fontSize: 12 }}>Si la carte ne s’affiche pas dans votre navigateur, utilisez le bouton « Ouvrir dans Google Maps ».</div>
      </section>
    </div>
  );
}
