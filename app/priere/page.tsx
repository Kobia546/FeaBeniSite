import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Demander une prière | MC2G" };

async function submitPrayerRequest(formData: FormData) {
  "use server";
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const subject = String(formData.get("subject") || "").trim();
  const message = String(formData.get("message") || "").trim();
  const confidential = formData.get("confidential") === "on";

  if (!name || name.length > 120 || !subject || subject.length > 160 || message.length < 10 || message.length > 5000) {
    redirect("/priere?erreur=validation");
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { error } = await supabase.from("prayer_requests").insert({
    requester_id: user?.id ?? null,
    requester_name: name,
    requester_email: email || null,
    subject,
    message,
    confidential,
  });

  if (error) redirect("/priere?erreur=envoi");
  redirect("/priere?envoye=1");
}

export default async function PrierePage({ searchParams }: { searchParams: Promise<{ envoye?: string; erreur?: string }> }) {
  const params = await searchParams;
  return (
    <main className="prayer-page">
      <div className="prayer-shell">
        <header className="prayer-heading">
          <span className="prayer-eyebrow">NOUS PRIONS AVEC VOUS</span>
          <h1>Déposer une demande de prière</h1>
          <p>Vous pouvez partager librement votre sujet de prière. Notre équipe de prière de la MC2G le recevra avec attention et confidentialité.</p>
        </header>
        {params.envoye === "1" && <div role="status" className="prayer-success"><strong>Votre demande a bien été envoyée.</strong><span>Que la paix de Dieu vous accompagne. Notre équipe vous portera dans la prière.</span></div>}
        {params.erreur && <div role="alert" className="prayer-error">L’envoi n’a pas abouti. Vérifiez les champs et réessayez. Si le problème persiste, contactez l’administration de l’église.</div>}
        <form action={submitPrayerRequest} className="prayer-form">
          <div className="prayer-form-intro"><span className="prayer-form-icon">♡</span><div><h2>Votre sujet de prière</h2><p>Les champs marqués d’un astérisque sont obligatoires.</p></div></div>
          <div className="prayer-fields">
            <label className="prayer-field"><span>Nom et prénoms <b>*</b></span><input name="name" required maxLength={120} placeholder="Ex. : Jean Kouassi" autoComplete="name" /></label>
            <label className="prayer-field"><span>Adresse e-mail <small>(facultatif)</small></span><input name="email" type="email" maxLength={254} placeholder="exemple@domaine.com" autoComplete="email" /></label>
            <label className="prayer-field prayer-field-full"><span>Sujet de prière <b>*</b></span><input name="subject" required maxLength={160} placeholder="En quelques mots, quel est votre sujet ?" /></label>
            <label className="prayer-field prayer-field-full"><span>Votre demande <b>*</b></span><textarea name="message" required minLength={10} maxLength={5000} rows={7} placeholder="Décrivez votre sujet de prière ici…" /></label>
          </div>
          <label className="prayer-confidential"><input type="checkbox" name="confidential" defaultChecked /><span><strong>Garder ma demande confidentielle</strong><small>Votre demande sera réservée à l’équipe autorisée de prière.</small></span></label>
          <div className="prayer-form-footer"><p>« Là où deux ou trois sont assemblés en mon nom, je suis au milieu d’eux. »</p><button type="submit">Envoyer ma demande <span>→</span></button></div>
        </form>
        <p className="prayer-privacy">Chaque demande est traitée avec respect, discrétion et bienveillance.</p>
      </div>
    </main>
  );
}
