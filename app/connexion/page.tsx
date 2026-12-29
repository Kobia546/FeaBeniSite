import AuthForm from "@/components/AuthForm";
export const metadata = { title: "Connexion | MC2G" };
export default function Page() {
  return <div className="auth-page"><div className="auth-side"><span className="auth-side-mark">✝</span><p className="auth-eyebrow">MC2G · ÉGLISE EN LIGNE</p><h1>Votre communauté, toujours près de vous.</h1><p>Retrouvez votre espace personnel, votre carte de membre et les informations de la vie de l’église.</p><span className="auth-side-verse">« Là où deux ou trois sont assemblés en mon nom, je suis au milieu d’eux. »</span><small>MATTHIEU 18:20</small></div><div className="auth-main"><AuthForm mode="login" /></div></div>;
}