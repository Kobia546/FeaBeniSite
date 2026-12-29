"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const sections = [
  { title: "MINISTÈRE", icon: "✦", links: [
    ["Programme", "/tv?show=Programme%20MC2G"],
    ["Enseignement", "/tv?show=Enseignement"],
    ["Prière", "/tv?show=Temps%20de%20pri%C3%A8re"],
    ["Miracle", "/tv?show=Miracle"],
    ["Témoignage", "/tv?show=T%C3%A9moignage%20vivant"]
  ]},
  { title: "ÉGLISE EN LIGNE", icon: "✧", links: [
    ["Entretien pastoral", "/accompagnement-spirituel/entretien-pastoral"],
    ["Écoute spirituelle", "/accompagnement-spirituel/ecoute-spirituelle"],
    ["Prière en ligne", "/chambre-priere"],
    ["École biblique", "/formation-biblique/ecole-biblique"],
    ["Formation des disciples", "/formation-biblique/formation-des-disciples"],
    ["Séminaires et conférences", "/seminaires"]
  ]},
  { title: "MÉDIAS", icon: "▶", links: [
    ["Télévision", "/tv"],
    ["Radio", "/radio"],
    ["Réseaux sociaux", "/medias/reseaux-sociaux"]
  ]},
  { title: "VISION 25", icon: "◇", links: [
    ["J’y adhère", "/vision-25/je-m-engage"],
    ["Orientations", "/vision-25/orientations"],
    ["Le projet", "/vision-25/projet"]
  ]},
  { title: "SOUTIEN", icon: "♡", links: [
    ["Carte de membre", "/mon-espace"],
    ["Offrandes", "/don"]
  ]},
  { title: "À PROPOS", icon: "ⓘ", links: [
    ["Notre Église", "/notre-eglise"],
    ["Biographie", "/biographie"]
  ]},
  { title: "CONTACTS", icon: "✉", links: [
    ["Nous contacter", "/contact"],
    ["Nous trouver", "/nous-trouver"]
  ]}
] as const;

const topGroups = [
  { id: "eglise-en-ligne", label: "Église en ligne", items: [["Entretien pastoral", "/accompagnement-spirituel/entretien-pastoral"], ["Écoute spirituelle", "/accompagnement-spirituel/ecoute-spirituelle"], ["Mon sujet de prière", "/priere"], ["Prière en ligne", "/chambre-priere"], ["Rendre un témoignage", "/temoignages"], ["École biblique", "/formation-biblique/ecole-biblique"], ["Formation des disciples", "/formation-biblique/formation-des-disciples"], ["Baptême", "/bapteme"], ["Séminaires et conférences", "/seminaires"]] },
  { id: "vision", label: "Vision 25", items: [["Je m’engage", "/vision-25/je-m-engage"], ["Orientations", "/vision-25/orientations"], ["Projet", "/vision-25/projet"]] },
  { id: "media", label: "Média", items: [["Radio", "/radio"], ["MC2G TV", "/tv"], ["Réseaux sociaux", "/medias/reseaux-sociaux"]] },
  { id: "soutien", label: "Soutien", items: [["Cartes de membre", "/mon-espace"], ["Offrandes – Ministère", "/don?affectation=Minist%C3%A8re"], ["Offrandes – Église", "/don?affectation=%C3%89glise"], ["Offrandes – Radio", "/don?affectation=Radio"]] }
] as const;

export default function MainNavigation({ isAdmin = false }: { isAdmin?: boolean }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const closeAll = () => { setSidebarOpen(false); setOpenGroup(null); };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") closeAll(); };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!sidebarOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [sidebarOpen]);

  return (
    <>
      <nav className="mc-nav mc-nav-mega" aria-label="Navigation principale">
        <a className={pathname === "/" ? "active mc-nav-home" : "mc-nav-home"} href="/" onClick={closeAll}><span className="mc-nav-label">Accueil</span></a>
        <button className="mc-sidebar-toggle" type="button" aria-label="Ouvrir le menu latéral" aria-expanded={sidebarOpen} aria-controls="mc-sidebar-navigation" onClick={() => setSidebarOpen(true)}>
          <span aria-hidden="true">☰</span><span className="mc-sidebar-toggle-label">Menu</span>
        </button>
      </nav>
      {sidebarOpen && <button className="mc-sidebar-backdrop" type="button" aria-label="Fermer le menu latéral" onClick={closeAll} />}
      <aside id="mc-sidebar-navigation" className={"mc-sidebar-drawer" + (sidebarOpen ? " is-open" : "")} aria-label="Menu latéral MC2G" aria-hidden={!sidebarOpen}>
        <div className="mc-sidebar-heading">
          <div className="mc-sidebar-brand">
            <img src="/mc2g-logo.jpeg.png" alt="Logo vert MC2G" />
            <div><strong>MC2G</strong><span>ÉGLISE EN LIGNE</span></div>
            <img className="mc-sidebar-gold-logo" src="/LOGO%20DOR%C3%89.png" alt="Logo doré MC2G" />
          </div>
          <button type="button" className="mc-sidebar-close" aria-label="Fermer le menu" onClick={closeAll}>×</button>
        </div>
        <nav className="mc-sidebar-content" aria-label="Rubriques du site">
          {sections.map(section => (
            <section className="mc-sidebar-section" key={section.title}>
              <button type="button" className="mc-sidebar-section-trigger" aria-expanded={openGroup === section.title} onClick={() => setOpenGroup(current => current === section.title ? null : section.title)}>
                {section.title}<span className="mc-sidebar-section-chevron" aria-hidden="true">{openGroup === section.title ? "−" : "+"}</span>
              </button>
              {openGroup === section.title && (
                <div className="mc-sidebar-section-links">
                  {section.links.filter(link => !isAdmin || link[1] !== "/contact").map(link => (
                    <a className={pathname === link[1] ? "mc-sidebar-link is-active" : "mc-sidebar-link"} href={link[1]} key={link[1]} onClick={closeAll}>{link[0]}</a>
                  ))}
                </div>
              )}
            </section>
          ))}
        </nav>
        <a className="mc-sidebar-direct" href="/tv" onClick={closeAll}>▣ Direct</a>
        <div className="mc-sidebar-footer"><span>MAISON CHARISMATIQUE DE LA 2NDE GLOIRE</span></div>
      </aside>
    </>
  );
}
