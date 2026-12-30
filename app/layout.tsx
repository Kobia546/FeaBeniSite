import LanguageTranslator from "@/components/LanguageTranslator";
import MainNavigation from "@/components/MainNavigation";
import Mc2gAiChat from "@/components/Mc2gAiChat";
import MemberAccessMenu from "@/components/MemberAccessMenu";
import PwaAutoInstall from "@/components/PwaAutoInstall";
import PwaInstallButton from "@/components/PwaInstallButton";
import PwaRegistration from "@/components/PwaRegistration";
import SessionNavigationActions from "@/components/SessionNavigationActions";
import SiteInteractions from "@/components/SiteInteractions";
import { createClient } from "@/lib/supabase/server";
import type { Metadata, Viewport } from "next";
import { Cinzel, Inter, Playfair_Display } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import "./language-translator.css";
import "./member-header-fixes.css";
import "./premium-navigation-refinements.css";
import "./premium-navigation.css";
import "./responsive.css";

export const dynamic = "force-dynamic";

const cinzel = Cinzel({ subsets: ["latin"], variable: "--font-cinzel", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });

export const metadata: Metadata = {
  title: "MC2G Église en Ligne",
  description: "Une assemblée, une vision, une communauté. Adorons Dieu ensemble, où que vous soyez.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "MC2G", statusBarStyle: "default" },
  icons: { icon: "/pwa-icon.svg", apple: "/mc2g-logo.jpeg.png" },
};

export const viewport: Viewport = {
  themeColor: "#267b45",
  colorScheme: "light",
};

const captureInstallPrompt = `(function(w){
  w.__mc2gInstallPromptListeners = w.__mc2gInstallPromptListeners || new Set();
  if (w.__mc2gInstallPromptListenerAttached) return;
  w.__mc2gInstallPromptListenerAttached = true;
  function emit(event){
    w.__mc2gInstallPrompt = event;
    w.__mc2gInstallPromptListeners.forEach(function(listener){ listener(event); });
  }
  w.addEventListener("beforeinstallprompt", function(event){
    event.preventDefault();
    emit(event);
  });
  w.addEventListener("appinstalled", function(){ emit(null); });
})(window);`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = user ? await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle() : { data: null };
  const isAdmin = profile?.role === "admin";
  return (
    <html lang="fr">
      <body className={`${cinzel.variable} ${inter.variable} ${playfair.variable}`}>
        <Script id="mc2g-capture-pwa-install" strategy="beforeInteractive">{captureInstallPrompt}</Script>
        <PwaRegistration />
        <PwaAutoInstall />
        <PwaInstallButton />
        <header className="mc-header">
          <a href="/" className="mc-brand"><span className="mc-brand-copy"><span className="mc-brand-top-row"><img className="mc-brand-main-logo mc-logo-animated" src="/mc2g-logo.jpeg.png" alt="Logo officiel de la Maison Charismatique de la 2nde Gloire" /><span className="mc-brand-title-stack"><b>MC2G</b><strong>Église en Ligne</strong></span><img className="mc-brand-ministries-logo" src="/logo%20ministrie%20png.png" alt="Logo FEA BENIDEDIEU Ministries" /></span><span className="mc-brand-slogan">Une assemblée · Une vision · Une communauté</span></span></a>
          <MainNavigation isAdmin={isAdmin} />
          <div className="mc-header-actions">
            <nav className="mc-header-quick-links" aria-label="Accès rapides MC2G">
              <a className="mc-quick-link mc-quick-support" href="/don">♡ Soutien</a>
              <a className="mc-quick-link mc-quick-radio" href="/radio">♫ Radio</a>
              
            </nav>
            <div className="mc-member-controls">
              <div className="mc-header-translate"><LanguageTranslator /></div>
              {user ? (
                <SessionNavigationActions isAdmin={isAdmin} />
              ) : (
                <MemberAccessMenu />
              )}
            </div>
          </div>
        </header>
        <SiteInteractions />
        <main>{children}</main>
        <Mc2gAiChat />
        <footer className="mc-footer mc-contact-footer">
          <div className="mc-footer-contact">
            <a href="mailto:mc2g@feabenidedieu.org" aria-label="Envoyer un courriel à MC2G"><span aria-hidden="true">✉</span> Mail : mc2g@feabenidedieu.org</a>
            <span className="mc-footer-separator" aria-hidden="true">|</span>
            <a href="https://feabenidedieu.org" target="_blank" rel="noreferrer" aria-label="Site officiel feabenidedieu.org"><span aria-hidden="true">◎</span> feabenidedieu.org</a>
            <span className="mc-footer-separator" aria-hidden="true">|</span>
            <a href="https://wa.me/2250708170217" target="_blank" rel="noreferrer" aria-label="Contacter MC2G sur WhatsApp"><span className="mc-footer-wa" aria-hidden="true">◉</span> Téléphone : + (225) 07 08 17 02 17</a>
            <span className="mc-footer-separator" aria-hidden="true">|</span>
            <nav className="mc-footer-socials" aria-label="Réseaux sociaux MC2G">
              <a href="https://www.facebook.com/maisoncharismatiquedeladeuxiemegloire/" target="_blank" rel="noreferrer" aria-label="Facebook MC2G">f</a>
              <a href="https://www.youtube.com/@charismatictvofficiel9636" target="_blank" rel="noreferrer" aria-label="YouTube MC2G">▶</a>
              <a href="https://www.tiktok.com/@fea_benidedieu_officiel" target="_blank" rel="noreferrer" aria-label="TikTok MC2G">♪</a>
            </nav>
            <strong className="mc-footer-church-name">MC2G – Maison Charismatique de la Seconde Gloire</strong>
            <span className="mc-footer-address">Adresse : 23 BP 1234 ABIDJAN 23</span>
          </div>
          <strong className="mc-footer-slogan">Ensemble pour la gloire de Dieu !</strong>
        </footer>
        <div className="mc-footer-copyright">© {new Date().getFullYear()} MC2G — Tous droits réservés</div>
      </body>
    </html>
  );
}
