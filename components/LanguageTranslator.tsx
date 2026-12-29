"use client";

import { useEffect, useState } from "react";

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: {
      translate?: {
        TranslateElement: new (options: { pageLanguage: string; includedLanguages: string; autoDisplay: boolean }, elementId: string) => unknown;
      };
    };
  }
}

export default function LanguageTranslator() {
  const [language, setLanguage] = useState("fr");

  useEffect(() => {
    const hideGoogleBanner = () => {
      document.querySelectorAll(".goog-te-banner-frame, iframe.goog-te-banner-frame, .goog-te-balloon-frame, #goog-gt-tt").forEach((node) => {
        (node as HTMLElement).style.setProperty("display", "none", "important");
      });
      document.documentElement.style.setProperty("top", "0px", "important");
      document.body.style.setProperty("top", "0px", "important");
      document.body.style.setProperty("position", "static", "important");
    };
    hideGoogleBanner();
    const observer = new MutationObserver(hideGoogleBanner);
    observer.observe(document.documentElement, { childList: true, subtree: true });

    const existing = document.querySelector<HTMLSelectElement>(".goog-te-combo");
    if (existing) {
      setLanguage(existing.value || "fr");
    }

    window.googleTranslateElementInit = () => {
      if (window.google?.translate?.TranslateElement && !document.querySelector("#mc-google-translate .goog-te-combo")) {
        new window.google.translate.TranslateElement(
          { pageLanguage: "fr", includedLanguages: "en,es", autoDisplay: false },
          "mc-google-translate"
        );
        window.setTimeout(hideGoogleBanner, 250);
        window.setTimeout(hideGoogleBanner, 1000);
      }
    };

    if (!document.querySelector('script[data-mc2g-translate="true"]')) {
      const script = document.createElement("script");
      script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;
      script.dataset.mc2gTranslate = "true";
      document.head.appendChild(script);
    } else if (window.google?.translate?.TranslateElement) {
      window.googleTranslateElementInit();
    }

    return () => {
      observer.disconnect();
      delete window.googleTranslateElementInit;
    };
  }, []);

  const changeLanguage = (nextLanguage: string) => {
    setLanguage(nextLanguage);
    const combo = document.querySelector<HTMLSelectElement>(".goog-te-combo");
    if (nextLanguage === "fr") {
      document.cookie = "googtrans=/fr/fr; path=/";
      document.cookie = "googtrans=/fr/fr; path=/; domain=" + window.location.hostname;
      window.location.reload();
      return;
    }
    if (combo) {
      combo.value = nextLanguage;
      combo.dispatchEvent(new Event("change", { bubbles: true }));
    }
  };

  return (
    <>
      <div className="mc-language-picker mc-language-flag" aria-label="Traduire la page">
        <span aria-hidden="true">{language === "fr" ? "🇫🇷" : language === "en" ? "🇬🇧" : "🇪🇸"}</span>
        <select aria-label="Choisir la langue" value={language} onChange={(event) => changeLanguage(event.target.value)}>
          <option value="fr">🇫🇷 Français</option>
          <option value="en">🇬🇧 English</option>
          <option value="es">🇪🇸 Español</option>
        </select>
      </div>
      <div id="mc-google-translate" className="mc-google-translate" aria-hidden="true" />
    </>
  );
}
