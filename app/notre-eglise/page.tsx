import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Notre Église | MC2G" };

export default async function NotreEglisePage() {
  const supabase = await createClient();
  const { data: visuals } = await supabase
    .from("homepage_visuals")
    .select("id,title,description,image_path,alt_text,created_at")
    .eq("is_active", true)
    .eq("placement", "gallery")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  const gallery = (visuals || []).map((item) => ({
    ...item,
    url: supabase.storage.from("homepage-visuals").getPublicUrl(item.image_path).data.publicUrl,
  }));

  return (
    <div className="wrap mc-church-page" style={{ maxWidth: 1100, margin: "0 auto", padding: "42px 20px" }}>
      <p className="mc-eyebrow">QUI SOMMES-NOUS ?</p>
      <h1 style={{ fontSize: 34, fontWeight: 900, color: "#08245c" }}>Notre Église</h1>
      <section className="panel" style={{ padding: 24, marginTop: 20 }}>
        <h2 style={{ fontSize: 22, fontWeight: 800 }}>Maison Charismatique de la 2nde Gloire</h2>
        <p>La MC2G est une communauté de foi appelée à célébrer Jésus-Christ, grandir dans la Parole et servir avec amour. Une assemblée, une vision, une communauté.</p>
        <p className="muted">Une assemblée, une vision, une communauté.</p>
        <div style={{marginTop:22}}><a href="/nous-trouver" style={{display:"inline-flex",alignItems:"center",justifyContent:"center",minHeight:46,padding:"0 22px",borderRadius:999,background:"linear-gradient(135deg,#f2d58c,#c99b3d)",color:"#102448",fontWeight:900,textDecoration:"none"}}>📍 Nous trouver</a></div>
      </section>
      <section className="mc-public-gallery" aria-labelledby="mc-public-gallery-title">
        <div className="mc-public-gallery-heading">
          <div><p className="mc-eyebrow">EN IMAGES</p><h2 id="mc-public-gallery-title">Galerie publique</h2></div>
          <span>{gallery.length} {gallery.length > 1 ? "visuels" : "visuel"}</span>
        </div>
        {gallery.length ? (
          <div className="mc-public-gallery-grid">
            {gallery.map((item) => (
              <figure className="mc-public-gallery-item" key={item.id}>
                <img src={item.url} alt={item.alt_text || item.title || "Galerie publique MC2G"} loading="lazy" />
                {(item.title || item.description) && <figcaption>{item.title && <strong>{item.title}</strong>}{item.description && <p>{item.description}</p>}</figcaption>}
              </figure>
            ))}
          </div>
        ) : (
          <p className="muted mc-public-gallery-empty">La galerie sera affichée ici dès que des visuels auront été publiés depuis l’administration MC2G.</p>
        )}
      </section>
    </div>
  );
}
