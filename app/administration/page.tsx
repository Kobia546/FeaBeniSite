import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminNavigation from "@/components/AdminNavigation";
import { getMc2gAdminContext, MC2G_MODULES } from "@/lib/mc2g-admin-permissions";

export const metadata = { title: "Administration | MC2G" };
export const dynamic = "force-dynamic";

function Stat({ label, value, detail, icon }: { label: string; value: number | string; detail: string; icon: string }) {
  return (
    <article style={{ background: "#fff", border: "1px solid #e5eaf3", borderRadius: 18, padding: 22, boxShadow: "0 8px 24px rgba(7,27,73,.06)", minWidth: 0 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
        <span style={{ color: "#63718b", fontSize: 13, fontWeight: 700 }}>{label}</span>
        <span aria-hidden="true" style={{ width: 40, height: 40, display: "grid", placeItems: "center", borderRadius: 12, background: "#fff6d8", color: "#9a6b00", fontSize: 20 }}>{icon}</span>
      </div>
      <strong style={{ display: "block", fontSize: 34, lineHeight: 1.1, color: "#09245b", marginTop: 15 }}>{value}</strong>
      <span style={{ display: "block", color: "#8a96aa", fontSize: 11, marginTop: 7 }}>{detail}</span>
    </article>
  );
}

export default async function AdminPage() {
  const { supabase, user, profile, isAdmin, permissions, allowedModules } = await getMc2gAdminContext();
  if (!isAdmin) {
    const assigned = MC2G_MODULES.filter(item => allowedModules.includes(item.key));
    return <main style={{minHeight:"75vh",background:"#f3f6fb",padding:"28px 16px 56px"}}>
      <div style={{maxWidth:1100,margin:"0 auto"}}>
        <section style={{background:"linear-gradient(120deg,#061943,#174b91)",color:"#fff",borderRadius:22,padding:"28px clamp(18px,4vw,36px)"}}>
          <p style={{color:"#ffd44d",fontSize:11,fontWeight:900,letterSpacing:2}}>ESPACE RESPONSABLE MC2G</p>
          <h1 style={{fontSize:"clamp(27px,4vw,38px)",fontWeight:900,margin:"8px 0"}}>Mon espace d’administration</h1>
          <p style={{color:"#d9e5fb",margin:0}}>Bienvenue {profile?.full_name || user.email}. Retrouvez ici les rubriques qui vous ont été confiées.</p>
        </section>
        <AdminNavigation role={profile?.role || "member"} current="/administration" permissions={permissions}/>
        <h2 style={{color:"#10234e",fontSize:22,fontWeight:900,margin:"28px 0 14px"}}>Mes rubriques autorisées</h2>
        {assigned.length ? <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(230px,1fr))",gap:14}}>
          {assigned.map(item=>{const grant=permissions.find(p=>p.module_key===item.key);return <a key={item.key} href={item.href} style={{background:"#fff",border:"1px solid #e2e8f0",borderRadius:16,padding:20,textDecoration:"none",color:"#10234e",boxShadow:"0 6px 20px #0b24500c"}}>
            <span style={{fontSize:24}}>{item.icon}</span><h3 style={{fontSize:17,fontWeight:900,margin:"12px 0 7px"}}>{item.label}</h3>
            <span style={{display:"inline-block",fontSize:11,fontWeight:850,color:grant?.can_manage?"#17643a":"#2459b5",background:grant?.can_manage?"#e9f7ee":"#edf3ff",padding:"6px 10px",borderRadius:30}}>{grant?.can_manage?"Consultation et gestion":"Consultation uniquement"}</span>
            <p style={{fontSize:12,color:"#6b7890",margin:"12px 0 0"}}>Ouvrir cette rubrique →</p>
          </a>})}
        </div> : <p className="panel" style={{padding:18}}>Aucune rubrique ne vous est actuellement attribuée. Contactez l’administrateur général.</p>}
        <a href="/mon-espace" style={{display:"inline-flex",alignItems:"center",gap:8,marginTop:26,border:"1px solid #ffffff70",borderRadius:10,padding:"11px 16px",background:"#ffffff12",color:"#fff",fontWeight:800,textDecoration:"none"}}>← Retour à l’espace personnel</a>
      </div>
    </main>;
  }

  const [
    { count: membersCount }, { count: activeCardsCount }, { count: eventsCount }, { count: pendingPrayersCount },
    { data: recentMembers }, { data: recentEvents }, { data: recentPrayers },
  ] = await Promise.all([
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase.from("membership_cards").select("*", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("church_events").select("*", { count: "exact", head: true }),
    supabase.from("prayer_requests").select("*", { count: "exact", head: true }).eq("status", "received"),
    supabase.from("profiles").select("id, full_name, phone, role, created_at").order("created_at", { ascending: false }).limit(6),
    supabase.from("church_events").select("id, title, starts_at, published").order("starts_at", { ascending: true }).limit(5),
    supabase.from("prayer_requests").select("id, requester_name, subject, status, created_at").order("created_at", { ascending: false }).limit(5),
  ]);

  const panel: React.CSSProperties = { background: "#fff", border: "1px solid #e5eaf3", borderRadius: 18, padding: 22, boxShadow: "0 8px 24px rgba(7,27,73,.05)" };
  const row: React.CSSProperties = { padding: "12px 0", borderBottom: "1px solid #edf0f6" };

  return (
    <div className="admin-dashboard" style={{ minHeight: "70vh", background: "linear-gradient(180deg,#eef3fb 0%,#f7f9fd 55%,#eef3fb 100%)", padding: "30px 18px 56px" }}>
      <div style={{ maxWidth: 1240, margin: "0 auto" }}>
        <section className="admin-dashboard-hero" style={{ background: "linear-gradient(120deg,#061943 0%,#103779 65%,#1b4e99 100%)", borderRadius: 22, padding: "30px clamp(20px,4vw,42px)", color: "#fff", boxShadow: "0 16px 38px rgba(5,25,67,.2)", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", right: -35, top: -100, width: 300, height: 300, borderRadius: "50%", border: "1px solid #ffffff20", boxShadow: "0 0 0 35px #ffffff09,0 0 0 70px #ffffff07" }} />
          <div style={{ position: "relative", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 22 }}>
            <div>
              <p style={{ color: "#ffd44d", fontSize: 11, fontWeight: 900, letterSpacing: 2, margin: "0 0 10px" }}>ESPACE ADMINISTRATEUR GÉNÉRAL</p>
              <h1 style={{ fontSize: "clamp(28px,4vw,42px)", fontWeight: 900, lineHeight: 1.08, margin: 0 }}>Tableau de bord MC2G</h1>
              <p style={{ color: "#d9e5fb", margin: "12px 0 0", fontSize: 14 }}>Bienvenue {profile.full_name || user.email}. Pilotez la vie et les activités de votre communauté.</p>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
              <a href="/administration/roles" style={{ border: "1px solid #ffd44d", background: "#ffd44d", color: "#09245b", borderRadius: 999, padding: "12px 18px", fontWeight: 900, textDecoration: "none" }}>♙ Rôles et autorisations →</a>
              <a href="/mon-espace" style={{ border: "1px solid #ffffff70", background: "#ffffff12", color: "#fff", borderRadius: 999, padding: "12px 18px", fontWeight: 800, textDecoration: "none" }}>← Retour à l’espace personnel</a>
            </div>
          </div>
          <div style={{ position: "relative", marginTop: 24, paddingTop: 17, borderTop: "1px solid #ffffff25", display: "flex", flexWrap: "wrap", gap: 10, color: "#dce7fb", fontSize: 12 }}>
            <span>✦ Administration sécurisée</span><span>·</span><span>Maison Charismatique de la 2nde Gloire</span>
          </div>
        </section>

        <AdminNavigation role="admin" current="/administration" permissions={permissions} />

        <section className="admin-stats-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))", gap: 14, marginTop: 20 }}>
          <Stat label="Membres inscrits" value={membersCount ?? "—"} detail="Comptes membres enregistrés" icon="♙" />
          <Stat label="Cartes actives" value={activeCardsCount ?? "—"} detail="Cartes actuellement valides" icon="▣" />
          <Stat label="Événements" value={eventsCount ?? "—"} detail="Événements dans le calendrier" icon="▦" />
          <Stat label="Prières à traiter" value={pendingPrayersCount ?? "—"} detail="Demandes reçues en attente" icon="♡" />
        </section>

        <section className="admin-activity-section" style={{ marginTop: 30 }}>
          <div style={{ marginBottom: 14 }}><p style={{ color: "#b17a08", fontSize: 10, letterSpacing: 1.8, fontWeight: 900, margin: "0 0 5px" }}>SUIVI</p><h2 style={{ color: "#10234e", fontSize: 23, fontWeight: 900, margin: 0 }}>Activité récente</h2></div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 14 }}>
            <section style={panel}>
              <h3 style={{ margin: "0 0 8px", fontSize: 17, color: "#10234e" }}>Derniers membres</h3>
              {recentMembers?.length ? recentMembers.map(member => <div key={member.id} style={row}><strong style={{ fontSize: 13 }}>{member.full_name || "Nom non renseigné"}</strong><p style={{ color: "#718099", fontSize: 11, margin: "4px 0 0" }}>{member.phone || "Téléphone non renseigné"} · {member.role}</p></div>) : <p style={{ color: "#718099", fontSize: 12 }}>Aucun membre trouvé.</p>}
              <a href="/administration/membres" style={{ display: "inline-block", color: "#2459b5", fontWeight: 800, fontSize: 12, marginTop: 13 }}>Voir les membres →</a>
            </section>
            <section style={panel}>
              <h3 style={{ margin: "0 0 8px", fontSize: 17, color: "#10234e" }}>Prochains événements</h3>
              {recentEvents?.length ? recentEvents.map(event => <div key={event.id} style={row}><strong style={{ fontSize: 13 }}>{event.title}</strong><p style={{ color: "#718099", fontSize: 11, margin: "4px 0 0" }}>{new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Abidjan" }).format(new Date(event.starts_at))} · {event.published ? "Publié" : "Brouillon"}</p></div>) : <p style={{ color: "#718099", fontSize: 12 }}>Aucun événement enregistré.</p>}
              <a href="/administration/evenements" style={{ display: "inline-block", color: "#087e8b", fontWeight: 800, fontSize: 12, marginTop: 13 }}>Gérer les événements →</a>
            </section>
            <section style={panel}>
              <h3 style={{ margin: "0 0 8px", fontSize: 17, color: "#10234e" }}>Demandes de prière récentes</h3>
              {recentPrayers?.length ? recentPrayers.map(request => <div key={request.id} style={row}><strong style={{ fontSize: 13 }}>{request.subject}</strong><p style={{ color: "#718099", fontSize: 11, margin: "4px 0 0" }}>{request.requester_name} · {request.status}</p></div>) : <p style={{ color: "#718099", fontSize: 12 }}>Aucune demande de prière enregistrée.</p>}
              <a href="/administration/prieres" style={{ display: "inline-block", color: "#7c3aed", fontWeight: 800, fontSize: 12, marginTop: 13 }}>Suivre les demandes →</a>
            </section>
          </div>
        </section>
        <p style={{ textAlign: "center", color: "#8a96aa", fontSize: 11, marginTop: 28 }}>MC2G Église en Ligne · Espace réservé aux administrateurs autorisés</p>
      </div>
    </div>
  );
}
