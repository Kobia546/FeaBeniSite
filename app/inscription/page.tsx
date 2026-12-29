import AuthForm from "@/components/AuthForm";
export const metadata = { title: "Inscription | MC2G" };
export default function Page() {
  return <div className="auth-page"><div className="auth-side"><span className="auth-side-mark">✝</span><p className="auth-eyebrow">MC2G · ÉGLISE EN LIGNE</p><h1>Bienvenue dans la famille MC2G.</h1><p>Créez votre espace personnel pour rester connecté à votre communauté et retrouver votre carte de membre.</p><span className="auth-side-verse">Une assemblée · Une vision · Une communauté</span></div><div className="auth-main"><AuthForm mode="signup" /></div></div>;
}