"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const signup = mode === "signup";

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setInfo("");
    setBusy(true);
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email")).trim();
    const password = String(fd.get("password"));
    try {
      const supabase = createClient();
      if (signup) {
        const { data, error } = await supabase.auth.signUp({
          email, password,
          options: { data: { full_name: String(fd.get("name") || "").trim() }, emailRedirectTo: location.origin + "/auth/callback" },
        });
        if (error) throw error;
        if (data.session) { router.push("/mon-espace"); router.refresh(); }
        else setInfo("Compte créé. Consultez votre e-mail pour confirmer votre inscription.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push("/mon-espace");
        router.refresh();
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Une erreur est survenue.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-card">
      <p className="auth-eyebrow">MAISON DE LA COMPASSION ET DE LA GRÂCE</p>
      <h2>{signup ? "Rejoindre la communauté" : "Heureux de vous retrouver"}</h2>
      <p className="auth-intro">{signup ? "Créez votre compte personnel pour rejoindre la famille MC2G." : "Connectez-vous pour retrouver votre espace membre et vos informations."}</p>
      <form onSubmit={submit} className="auth-form">
        {signup && <label>Nom et prénoms<input className="field" name="name" autoComplete="name" placeholder="Votre nom complet" required /></label>}
        <label>Adresse e-mail<input className="field" name="email" type="email" autoComplete="email" placeholder="exemple@domaine.com" required /></label>
        <label>Mot de passe<input className="field" name="password" type="password" autoComplete={signup ? "new-password" : "current-password"} placeholder="Votre mot de passe" minLength={6} required /></label>
        <button className="auth-submit" disabled={busy}>{busy ? "Veuillez patienter…" : signup ? "Créer mon compte" : "Me connecter"} <span>→</span></button>
      </form>
      {error && <p className="auth-alert" role="alert">{error}</p>}
      {info && <p className="auth-success" role="status">{info}</p>}
      <p className="auth-switch">{signup ? "Vous avez déjà un compte ?" : "Pas encore de compte ?"} <a href={signup ? "/connexion" : "/inscription"}>{signup ? "Se connecter" : "Créer un compte"}</a></p>
      <a className="auth-home-link" href="/">← Retour à l’accueil</a>
    </section>
  );
}