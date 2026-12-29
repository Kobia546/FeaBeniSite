import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminNavigation from "@/components/AdminNavigation";
import { createSeminar, toggleSeminarPublication } from "@/app/seminaires/actions";

import { getMc2gAdminContext } from "@/lib/mc2g-admin-permissions";
export const metadata = { title: "Gestion des séminaires | MC2G" };
export const dynamic = "force-dynamic";

export default async function AdminSeminarsPage({ searchParams }: { searchParams: Promise<{ creation?: string; erreur?: string }> }) {
  const params = await searchParams;
  const { supabase, profile, isAdmin, canManage, permissions } = await getMc2gAdminContext("seminars");
  const { data: seminars } = await supabase.from("church_seminars").select("id,title,description,starts_at,ends_at,capacity,published,church_seminar_registrations(id,member_id,registered_at)").order("starts_at", { ascending: false });
  const memberIds = Array.from(new Set((seminars || []).flatMap(item => (item.church_seminar_registrations || []).map((registration: { member_id: string }) => registration.member_id))));
  const { data: memberProfiles } = memberIds.length ? await supabase.from("profiles").select("id,full_name,phone").in("id", memberIds) : { data: [] as { id: string; full_name: string | null; phone: string | null }[] };
  const membersById = new Map((memberProfiles || []).map(member => [member.id, member]));
  const panel: React.CSSProperties = { background: "#fff", border: "1px solid #e5eaf3", borderRadius: 16, padding: 20, marginTop: 18 };
  return <main className="wrap" style={{ maxWidth: 1120, margin: "0 auto", padding: "30px 18px 60px" }}>
    <AdminNavigation role={profile.role} current="/administration/seminaires"/>
    <p className="mc-eyebrow" style={{ marginTop: 24 }}>ORGANISATION DES CONFÉRENCES</p><h1 style={{ fontSize: 32, fontWeight: 900, color: "#09245b" }}>Séminaires en ligne</h1>
    <p className="muted">Créez une conférence, définissez sa date et son lien de visioconférence, puis publiez-la pour permettre aux membres de s’inscrire.</p>
    {params.creation === "ok" && <p role="status" style={{ color: "#17643a", marginTop: 12 }}>Le séminaire a été créé.</p>}
    {params.erreur && <p role="alert" style={{ color: "#a22", marginTop: 12 }}>Création impossible. Vérifiez les champs et le lien HTTPS, puis réessayez.</p>}
    <form action={createSeminar} style={panel}>
      <h2 style={{ fontSize: 20, fontWeight: 900, color: "#09245b" }}>Programmer une conférence</h2>
      <label style={{ display: "block", fontWeight: 800, marginTop: 14 }}>Titre de la conférence<input required name="title" maxLength={160} style={field}/></label>
      <label style={{ display: "block", fontWeight: 800, marginTop: 12 }}>Présentation<textarea name="description" rows={3} style={field}/></label>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 12 }}>
        <label style={{ display: "block", fontWeight: 800, marginTop: 12 }}>Date et heure de début<input required name="starts_at" type="datetime-local" style={field}/></label>
        <label style={{ display: "block", fontWeight: 800, marginTop: 12 }}>Date et heure de fin<input name="ends_at" type="datetime-local" style={field}/></label>
      </div>
      <label style={{ display: "block", fontWeight: 800, marginTop: 12 }}>Lien de visioconférence (Zoom, Google Meet, etc.)<input required name="meeting_url" type="url" placeholder="https://" style={field}/><small className="muted">Ce lien reste privé et n’est visible que par les membres inscrits.</small></label>
      <label style={{ display: "flex", alignItems: "center", gap: 9, marginTop: 14 }}><input type="checkbox" name="published"/> Publier immédiatement et ouvrir les inscriptions</label>
      <button type="submit" style={{ marginTop: 18, padding: "12px 18px", border: 0, borderRadius: 9, background: "#09245b", color: "#fff", fontWeight: 850 }}>Créer le séminaire</button>
    </form>
    <section style={panel}><h2 style={{ fontSize: 20, fontWeight: 900, color: "#09245b" }}>Conférences programmées</h2>
      {!seminars?.length ? <p className="muted" style={{ marginTop: 12 }}>Aucun séminaire créé.</p> : seminars.map(item => <article key={item.id} style={{ padding: "16px 0", borderBottom: "1px solid #edf0f6" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}><div><strong>{item.title}</strong><p className="muted" style={{ fontSize: 12, marginTop: 5 }}>{new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeStyle: "short", timeZone: "Africa/Abidjan" }).format(new Date(item.starts_at))} · {item.church_seminar_registrations?.length || 0} inscrit(s) · {item.published ? "Publié" : "Brouillon"}</p></div>
          <form action={toggleSeminarPublication}><input type="hidden" name="seminar_id" value={item.id}/><input type="hidden" name="published" value={String(!item.published)}/><button type="submit" style={{ padding: "9px 12px", borderRadius: 8, border: "1px solid #dce4ef", background: "#fff", fontWeight: 800 }}>{item.published ? "Dépublier" : "Publier"}</button></form></div>
        {item.church_seminar_registrations?.length ? <details style={{ marginTop: 10 }}><summary style={{ cursor: "pointer", fontWeight: 800 }}>Voir les inscrits ({item.church_seminar_registrations.length})</summary><ul style={{ marginTop: 8, paddingLeft: 20 }}>{item.church_seminar_registrations.map((r: { id: string; member_id: string; registered_at: string })=>{ const member = membersById.get(r.member_id); return <li key={r.id} style={{ fontSize: 13 }}>{member?.full_name || "Nom non renseigné"}{member?.phone ? " · " + member.phone : ""} · Inscrit le {new Intl.DateTimeFormat("fr-FR",{dateStyle:"medium",timeZone:"Africa/Abidjan"}).format(new Date(r.registered_at))}</li>; })}</ul></details> : null}
      </article>)}
    </section>
  </main>;
}

const field: React.CSSProperties = { display: "block", width: "100%", marginTop: 7, padding: 11, border: "1px solid #dce4ef", borderRadius: 9, font: "inherit" };
