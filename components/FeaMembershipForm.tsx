"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const initial = { fullName: "", email: "", phone: "", country: "", city: "", category: "Membre actif", motivation: "", preferredService: "", consent: false };
type FormState = typeof initial;

export default function FeaMembershipForm() {
  const [form, setForm] = useState<FormState>(initial);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ok:boolean;text:string}|null>(null);
  const update = (key: keyof FormState, value: string | boolean) => setForm(current => ({...current, [key]: value}));
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form.consent) return;
    setBusy(true); setFeedback(null);
    const supabase = createClient();
    const { error } = await supabase.from("fea_ministry_memberships").insert({
      full_name: form.fullName.trim(), email: form.email.trim() || null, phone: form.phone.trim(),
      country: form.country.trim(), city: form.city.trim() || null, membership_type: form.category,
      motivation: form.motivation.trim(), preferred_service: form.preferredService || null, contact_consent: form.consent
    });
    setBusy(false);
    if (error) { setFeedback({ok:false,text:"Votre demande n’a pas pu être enregistrée. Réessayez dans quelques instants ou contactez le Ministère par e-mail."}); return; }
    setFeedback({ok:true,text:"Votre demande d’adhésion a bien été transmise à FEA BENIDEDIEU Ministries. L’équipe pourra vous recontacter."});
    setForm(initial);
  }
  return <section className="fea-membership-form-section" aria-labelledby="fea-form-title">
    <div className="fea-form-heading"><p className="fea-kicker">FORMULAIRE D’ADHÉSION</p><h2 id="fea-form-title">Rejoindre la mission</h2><p>Complétez cette fiche pour manifester votre souhait de découvrir, servir ou soutenir FEA BENIDEDIEU Ministries. L’équipe prendra contact avec vous.</p></div>
    {feedback && <p role="status" className={feedback.ok ? "fea-form-success" : "fea-form-error"}>{feedback.text}</p>}
    <form className="fea-membership-form" onSubmit={submit}>
      <div className="fea-form-grid">
        <label>Nom et prénoms *<input required minLength={2} maxLength={140} autoComplete="name" value={form.fullName} onChange={e=>update("fullName",e.target.value)} placeholder="Votre nom complet"/></label>
        <label>Téléphone / WhatsApp *<input required type="tel" minLength={6} maxLength={40} autoComplete="tel" value={form.phone} onChange={e=>update("phone",e.target.value)} placeholder="+225 07 00 00 00 00"/></label>
        <label>Adresse e-mail<input type="email" maxLength={180} autoComplete="email" value={form.email} onChange={e=>update("email",e.target.value)} placeholder="vous@exemple.com"/></label>
        <label>Pays de résidence *<input required maxLength={100} autoComplete="country-name" value={form.country} onChange={e=>update("country",e.target.value)} placeholder="Votre pays"/></label>
        <label>Ville / localité<input maxLength={120} autoComplete="address-level2" value={form.city} onChange={e=>update("city",e.target.value)} placeholder="Votre ville"/></label>
        <label>Type d’adhésion souhaité *<select required value={form.category} onChange={e=>update("category",e.target.value)}><option>Membre actif</option><option>Partenaire particulier</option><option>Partenaire institutionnel</option></select></label>
        <label className="fea-form-full">Comment souhaitez-vous vous engager ? *<textarea required minLength={10} maxLength={2000} rows={4} value={form.motivation} onChange={e=>update("motivation",e.target.value)} placeholder="Présentez brièvement votre intérêt pour la vision et la mission."/></label>
        <label className="fea-form-full">Service, programme ou domaine d’intérêt (facultatif)<select value={form.preferredService} onChange={e=>update("preferredService",e.target.value)}><option value="">Je souhaite en discuter avec l’équipe</option><option>Prière et intercession</option><option>Évangélisation et campagnes</option><option>Formation et École des prophètes</option><option>Accompagnement des familles et des jeunes</option><option>Action sociale et humanitaire</option><option>Communication, médias et production</option><option>Partenariat et soutien matériel ou financier</option></select></label>
      </div>
      <label className="fea-consent"><input type="checkbox" required checked={form.consent} onChange={e=>update("consent",e.target.checked)}/> J’accepte que mes informations soient utilisées par l’équipe autorisée de FEA BENIDEDIEU Ministries afin de traiter ma demande et de me recontacter. *</label>
      <p className="fea-form-note">L’adhésion est libre. Aucun don ni engagement financier n’est exigé pour envoyer cette demande. Les contributions éventuelles restent volontaires.</p>
      <button type="submit" disabled={busy || !form.consent}>{busy ? "Transmission en cours…" : "Envoyer ma demande d’adhésion"}</button>
    </form>
  </section>;
}
