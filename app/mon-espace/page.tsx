import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updateMemberProfile } from "./actions";
import MemberEventReminders from "./MemberEventReminders";
import MemberNotifications from "./MemberNotifications";
import { MC2G_MODULES } from "@/lib/mc2g-admin-permissions";

export const dynamic = "force-dynamic";

function formatDate(value: string | null | undefined) {
  if (!value) return "Non renseignée";
  return new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "long", year: "numeric" }).format(new Date(value));
}

export default async function Page({ searchParams }: { searchParams: Promise<{ profil_enregistre?: string; profil_erreur?: string; profil_avertissement?: string }> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const [{ data: profile }, { data: card }, { data: registrations }, { data: moduleGrants }] = await Promise.all([
    supabase.from("profiles").select("full_name, phone, department, role, gender, nationality, profession, address, photo_url").eq("id", user.id).maybeSingle(),
    supabase.from("membership_cards").select("card_number, status, issued_at, renewed_at, replaced_at, baptism_status, baptized_at").eq("user_id", user.id).maybeSingle(),
    supabase.from("event_registrations").select("event_id, event:church_events(id,title,category,starts_at,location)").eq("user_id", user.id),
    supabase.from("mc2g_module_permissions").select("module_key,can_view,can_manage").eq("user_id", user.id),
  ]);
  const registeredEvents = (registrations || []).flatMap((row: any) => {
    const event = Array.isArray(row.event) ? row.event[0] : row.event;
    return event && new Date(event.starts_at).getTime() >= Date.now() ? [{ event_id: row.event_id, title: event.title, category: event.category, starts_at: event.starts_at, location: event.location, enabled: true }] : [];
  });
  const reminderRows = registeredEvents.length ? await supabase.from("event_reminder_preferences").select("event_id,enabled").eq("user_id", user.id).in("event_id", registeredEvents.map((e:any)=>e.event_id)) : {data:[]};
  const reminderMap = new Map((reminderRows.data || []).map((row:any)=>[row.event_id,row.enabled]));
  const memberReminders = registeredEvents.map((event:any)=>({...event,enabled:reminderMap.has(event.event_id)?Boolean(reminderMap.get(event.event_id)):true}));
  const [{ data: newsItems }, { data: readRows }] = await Promise.all([
    supabase.from("church_news").select("id,title,excerpt,category,published_at,created_at").eq("published",true).order("published_at",{ascending:false}).limit(10),
    supabase.from("member_notification_reads").select("notification_key").eq("user_id",user.id),
  ]);
  const readKeys = new Set((readRows || []).map((row:any)=>row.notification_key));
  const notifications = [
    ...(newsItems || []).map((item:any)=>({key:"news:"+item.id,kind:"actualite" as const,title:item.title,summary:item.excerpt||item.category,date:item.published_at||item.created_at,href:"/actualites",read:readKeys.has("news:"+item.id)})),
    ...memberReminders.map((item:any)=>({key:"event:"+item.event_id,kind:"evenement" as const,title:item.title,summary:(item.category||"Événement")+" · "+(item.location||""),date:item.starts_at,href:"/calendrier",read:readKeys.has("event:"+item.event_id)})),
  ].sort((a,b)=>new Date(b.date).getTime()-new Date(a.date).getTime());


  const fullName = profile?.full_name || user.user_metadata?.full_name || "Membre MC2G";
  const role = profile?.role || "member";
  const assignedManagement = (moduleGrants || []).flatMap((grant:any) => { const module = MC2G_MODULES.find(item => item.key === grant.module_key); return module && (grant.can_view || grant.can_manage) ? [{ ...module, canManage: grant.can_manage }] : []; });
  const roleLabels: Record<string, string> = { admin: "Administrateur général", prayer_team: "Équipe de prière", content_manager: "Responsable du contenu", member: "Membre" };
  const statusLabels: Record<string, string> = { active: "Active", suspended: "Suspendue", replaced: "Remplacée" };

  return (
    <div className="member-page">
      <section className="member-welcome">
        <div><p className="member-kicker">ESPACE PERSONNEL MC2G</p><h1>Bienvenue, {fullName}</h1><p>Votre espace personnel et vos informations réunis au même endroit.</p></div>
        {role === "admin" ? <a className="member-role member-admin-link" href="/administration">Administration MC2G <span aria-hidden="true">→</span></a> : <span className="member-role">{roleLabels[role] || "Membre"}</span>}
      </section>

      <div className="member-grid">
        <section className="member-card member-profile">
          <div className="member-section-title"><span className="member-icon">♙</span><div><h2>Mon profil</h2><p>Vos coordonnées personnelles</p></div></div>
          <dl className="member-details">
            <div><dt>Adresse e-mail</dt><dd>{user.email}</dd></div>
            <div><dt>Nom et prénoms</dt><dd>{fullName}</dd></div>
            <div><dt>Téléphone</dt><dd>{profile?.phone || "Non renseigné"}</dd></div>
            <div><dt>Département / service</dt><dd>{profile?.department || "Non renseigné"}</dd></div>
            <div><dt>Sexe</dt><dd>{profile?.gender || "Non renseigné"}</dd></div><div><dt>Nationalité</dt><dd>{profile?.nationality || "Non renseignée"}</dd></div><div><dt>Profession</dt><dd>{profile?.profession || "Non renseignée"}</dd></div><div><dt>Adresse</dt><dd>{profile?.address || "Non renseignée"}</dd></div>
          </dl>
          {params.profil_enregistre === "1" && <p role="status" className="panel" style={{padding:12,color:"#176b3a",background:"#eefaf1"}}>Vos informations ont été enregistrées avec succès.</p>}
          {params.profil_erreur && <p role="alert" className="panel" style={{padding:12,color:"#a32020",background:"#fff1f1"}}>Enregistrement impossible : {params.profil_erreur}</p>}
          {params.profil_avertissement && <p role="status" className="panel" style={{padding:12,color:"#805b08",background:"#fff8e5"}}>{params.profil_avertissement}</p>}
          <form action={updateMemberProfile} className="member-edit-form">
            <h3>Mettre à jour mes informations</h3>
            <label>Nom et prénoms<input className="field" name="full_name" defaultValue={fullName === "Membre MC2G" ? "" : fullName} required maxLength={120} /></label>
            <label>Téléphone<input className="field" name="phone" type="tel" defaultValue={profile?.phone || ""} maxLength={30} /></label>
            <label>Département / service<input className="field" name="department" defaultValue={profile?.department || ""} maxLength={100} /></label>
            <label>Sexe<select className="field" name="gender" defaultValue={profile?.gender || ""}><option value="">Choisir</option><option value="M">Masculin</option><option value="F">Féminin</option><option value="Autre">Autre</option></select></label>
            <label>Nationalité<input className="field" name="nationality" defaultValue={profile?.nationality || "Ivoirienne"} maxLength={80}/></label>
            <label>Profession<input className="field" name="profession" defaultValue={profile?.profession || ""} maxLength={120}/></label>
            <label>Adresse<input className="field" name="address" defaultValue={profile?.address || ""} maxLength={200}/></label>
            <label>Photo personnelle (JPG, PNG ou WEBP · 5 Mo max)<input className="field" type="file" name="photo" accept="image/jpeg,image/png,image/webp"/></label>
            <button className="member-save" type="submit">Enregistrer mes informations</button>
          </form>
        </section>

        <aside className="member-side member-profile-side">
          <section className="member-card"><MemberEventReminders initial={memberReminders}/></section>
          <MemberNotifications initial={notifications}/>
          <section className="member-card">
            <div className="member-section-title"><span className="member-icon">▣</span><div><h2>Ma carte de membre</h2><p>Votre identifiant au sein de MC2G</p></div></div>
            {card ? <div className="mc-official-member-card"><div className="mc-card-topline">MAISON CHARISMATIQUE DE LA 2NDE GLOIRE</div><div className="mc-card-heading"><div className="mc-card-status-banner"><img src="/mc2g-logo.jpeg.png" alt="Logo MC2G" /><b>CARTE DE MEMBRE {card.status==="active"?"ACTIVE":card.status==="suspended"?"SUSPENDUE":"REMPLACÉE"}{card.baptism_status==="baptized"?" · BAPTISÉ":""}</b><img src="/LOGO%20DOR%C3%89.png" alt="FEA BENIDEDIEU Ministries" /></div></div><div className="mc-card-content">{profile?.photo_url?<img className="mc-card-photo" src={profile.photo_url} alt={"Photo de "+fullName}/>:<div className="mc-card-photo mc-card-no-photo">PHOTO</div>}<dl><div><dt>Nom</dt><dd>{fullName}</dd></div><div><dt>Sexe</dt><dd>{profile?.gender||"—"}</dd></div><div><dt>Nationalité</dt><dd>{profile?.nationality||"—"}</dd></div><div><dt>Profession</dt><dd>{profile?.profession||"—"}</dd></div><div><dt>Adresse</dt><dd>{profile?.address||"—"}</dd></div></dl></div><strong className="mc-card-number">N° Membre : {card.card_number}</strong>{card.baptism_status==="baptized"&&<p className="mc-card-baptism">BAPTISÉ{card.baptized_at?" · "+formatDate(card.baptized_at):""}</p>}<div className="mc-card-footer">Contact en cas d’urgence : +225 07 08 17 02 17</div><p className="mc-card-issued">Émise le {formatDate(card.issued_at)}{card.renewed_at?" · Renouvelée le "+formatDate(card.renewed_at):""}</p></div> : <p className="member-empty">Votre carte sera attribuée après activation de votre dossier membre.</p>}
          </section>
          {assignedManagement.length > 0 && <section className="member-card member-shortcuts member-management-access">
            <h2>Mes espaces de gestion</h2>
            <p style={{color:"#718099",fontSize:12,margin:"0 0 10px"}}>Accédez directement aux rubriques qui vous ont été attribuées.</p>
            {assignedManagement.map((item:any) => <a href={item.href} key={item.key}>⚙ <span>{item.label}</span> <b>{item.canManage ? "Gérer →" : "Consulter →"}</b></a>)}
          </section>}
          <section className="member-card member-shortcuts">
            <h2>Mes accès</h2>
            <a href="/">⌂ <span>Accueil du site</span> <b>→</b></a>
            <a href="/calendrier">▦ <span>Calendrier de l’église</span> <b>→</b></a>
            <a href="/mon-espace/departements">✦ <span>Mes départements</span> <b>→</b></a>
            <a href="/mon-espace/departements/responsable">♙ <span>Pilotage de mon département</span> <b>→</b></a>
            <a href="/priere">♡ <span>Vie de prière</span> <b>→</b></a>
            <a href="/don">♥ <span>Faire un don</span> <b>→</b></a>
            {role === "prayer_team" && <a href="/administration/prieres">🙏 <span>Gestion des prières</span> <b>→</b></a>}
            {role === "content_manager" && <><a href="/administration/evenements">▦ <span>Gestion des événements</span> <b>→</b></a><a href="/administration/visuels">▧ <span>Gestion des visuels</span> <b>→</b></a></>}
          </section>
          <form action="/auth/signout" method="post"><button className="member-logout">Se déconnecter</button></form>
        </aside>
      </div>
    </div>
  );
}