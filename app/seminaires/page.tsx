import { createClient } from "@/lib/supabase/server";
import { registerForSeminar } from "./actions";

export const metadata = { title: "Séminaires en ligne | MC2G" };
export const dynamic = "force-dynamic";

export default async function SeminarsPage({ searchParams }: { searchParams: Promise<{ inscription?: string; erreur?: string }> }) {
  const supabase = await createClient();
  const [{ data: { user } }, { data: seminars }, params] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from("church_seminars").select("id,title,description,starts_at,ends_at,capacity").eq("published", true).or(`starts_at.gte.${new Date().toISOString()},ends_at.gte.${new Date().toISOString()}`).order("starts_at", { ascending: true }),
    searchParams,
  ]);
  const ids = (seminars || []).map(item => item.id);
  const [{ data: myRegistrations }, { data: meetingLinks }] = await Promise.all([
    user && ids.length ? supabase.from("church_seminar_registrations").select("seminar_id").eq("member_id", user.id).in("seminar_id", ids) : Promise.resolve({ data: [] as { seminar_id: string }[] }),
    user && ids.length ? supabase.from("church_seminar_links").select("seminar_id,meeting_url").in("seminar_id", ids) : Promise.resolve({ data: [] as { seminar_id: string; meeting_url: string }[] }),
  ]);
  const registered = new Set((myRegistrations || []).map(item => item.seminar_id));
  const links = new Map((meetingLinks || []).filter(item => registered.has(item.seminar_id)).map(item => [item.seminar_id, item.meeting_url]));
  return <main className="wrap" style={{ maxWidth: 1050, margin: "0 auto", padding: "42px 20px 64px" }}>
    <p className="mc-eyebrow">RENDEZ-VOUS SPIRITUELS EN LIGNE</p>
    <h1 style={{ fontSize: 36, fontWeight: 900, color: "#08245c" }}>Séminaires & conférences</h1>
    <p className="muted" style={{ maxWidth: 720 }}>Participez aux conférences en ligne organisées par l’équipe pastorale MC2G. L’inscription est réservée aux membres disposant d’un compte sur la plateforme. Le lien de connexion est communiqué uniquement aux participants inscrits.</p>
    {params.inscription === "ok" && <p role="status" style={{ padding: 12, background: "#e8f7ef", color: "#17643a", borderRadius: 10, marginTop: 18 }}>Votre inscription est enregistrée. Retrouvez le lien de connexion dans votre espace membre ou sur cette page.</p>}
    {params.erreur && <p role="alert" style={{ padding: 12, background: "#fff0f0", color: "#a22", borderRadius: 10, marginTop: 18 }}>L’inscription n’a pas pu être enregistrée. Vérifiez votre connexion et réessayez.</p>}
    {!seminars?.length ? <section className="panel" style={{ marginTop: 24, padding: 28 }}><h2 style={{ fontWeight: 850 }}>Aucune conférence programmée</h2><p className="muted" style={{ marginTop: 8 }}>Les prochains séminaires apparaîtront ici dès leur publication.</p></section> :
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(270px,1fr))", gap: 16, marginTop: 24 }}>
        {seminars.map(item => {
          const isRegistered = registered.has(item.id);
          return <article key={item.id} className="panel" style={{ padding: 20, borderTop: "4px solid #c49a32" }}>
            <p className="mc-eyebrow">CONFÉRENCE EN LIGNE</p><h2 style={{ fontSize: 21, fontWeight: 900, color: "#09245b", marginTop: 8 }}>{item.title}</h2>
            {item.description && <p className="muted" style={{ marginTop: 8, whiteSpace: "pre-wrap" }}>{item.description}</p>}
            <p style={{ marginTop: 14, fontWeight: 800, color: "#2459b5" }}>{new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeStyle: "short", timeZone: "Africa/Abidjan" }).format(new Date(item.starts_at))}</p>
            {item.ends_at && <p className="muted" style={{ fontSize: 13 }}>Fin : {new Intl.DateTimeFormat("fr-FR", { timeStyle: "short", timeZone: "Africa/Abidjan" }).format(new Date(item.ends_at))}</p>}
            
            {isRegistered ? <><div style={{ marginTop: 14, padding: 12, background: "#e8f7ef", color: "#17643a", borderRadius: 10, fontWeight: 800 }}>✓ Vous êtes inscrit à cette conférence.</div>{links.get(item.id) && <a href={links.get(item.id)} target="_blank" rel="noreferrer" style={{ display: "inline-block", marginTop: 12, padding: "11px 16px", borderRadius: 9, background: "#17643a", color: "#fff", textDecoration: "none", fontWeight: 800 }}>Rejoindre la conférence ↗</a>}</> :
              !user ? <a href="/connexion" style={{ display: "inline-block", marginTop: 14, padding: "11px 16px", borderRadius: 9, background: "#09245b", color: "#fff", textDecoration: "none", fontWeight: 800 }}>Se connecter pour s’inscrire</a> :
              <form action={registerForSeminar} style={{ marginTop: 14 }}><input type="hidden" name="seminar_id" value={item.id}/><button type="submit" style={{ padding: "11px 16px", border: 0, borderRadius: 9, background: "#09245b", color: "#fff", fontWeight: 800 }}>S’inscrire à la conférence</button></form>}
          </article>;
        })}
      </div>}
  </main>;
}
