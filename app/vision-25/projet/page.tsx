import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Le Projet Vision 25 | MC2G",
  description: "Découvrez Vision 25, une cité intégrée de sept hectares dédiée au réveil spirituel et au développement holistique.",
};

const poles = [
  {
    number: "01", title: "Le pôle spirituel et cultuel", intro: "Le cœur battant du réveil",
    items: [
      ["01", "L’implantation du réveil spirituel", "Pierre angulaire du projet : raviver la foi, restaurer les fondements bibliques et susciter une transformation morale durable des familles et des nations.", null],
      ["02", "Love of God Church", "Une église de 25 000 places, poumon communautaire dédié aux célébrations, à la prédication de la Parole et à la communion fraternelle.", "04-love-of-god-church.jpg.jpeg"],
      ["03", "L’Autel des Nations", "Un monument sous dôme abritant la croix, entouré des drapeaux des nations, avec en tête celui de la Côte d’Ivoire. Un lieu dédié à l’intercession prophétique pour les peuples et la paix mondiale.", "05-autel-des-nations.jpg.jpeg"],
      ["04", "Le Camp de prière Gethsémané", "Un sanctuaire structuré en blocs, avec des oliviers, des fontaines, des bancs et des prie-Dieu consacrés au jeûne et au combat spirituel.", "06-camp-gethsemane.jpg.jpeg"],
      ["05", "Le Camp David", "Un havre de silence et de sérénité composé de pavillons individuels en pleine nature pour les retraites spirituelles des pasteurs, leaders et couples.", "07-camp-david.jpg.jpeg"],
    ],
  },
  {
    number: "02", title: "Le pôle éducatif et académique", intro: "Former les générations futures",
    items: [
      ["06", "Groupe scolaire confessionnel", "Deux espaces dédiés et sécurisés : garderie, maternelle et primaire d’une part ; lycée avec cantine moderne d’autre part. L’ensemble allie excellence et valeurs chrétiennes.", "08-goupe-scolaire-primaire.jpeg.jpeg"],
      ["07", "Université & Résidence", "Un espace de formation de l’élite intellectuelle, scientifique et entrepreneuriale — sciences, gestion, technologies et lettres — avec hébergement intégré sur le campus.", "10-universite-residence.jpg.jpeg"],
      ["08", "L’École de la Vision", "Un institut dédié à la formation biblique, au leadership chrétien et à l’éthique ministérielle pour équiper les ouvriers et les disciples.", "11-ecole-vision.jpg.jpeg"],
    ],
  },
  {
    number: "03", title: "Le pôle médiatique", intro: "Porter le message au-delà des frontières",
    items: [
      ["09", "La chaîne de télévision", "Des plateaux et équipements de production modernes pour diffuser cultes en direct, enseignements, débats de société et programmes éducatifs à l’échelle nationale et internationale.", "15-pole-media-vision25.jpg.jpeg"],
      ["10", "La Radio FM et la Web Radio", "Une diffusion continue 24h/24 : la fréquence FM touche les auditeurs locaux tandis que la Web Radio connecte la diaspora et le monde entier par la louange et les méditations.", "15-pole-media-vision25.jpg.jpeg"],
    ],
  },
  {
    number: "04", title: "Le pôle social, sanitaire et économique", intro: "Servir l’homme intégral",
    items: [
      ["11", "L’Hôpital de la Vision 25", "Un centre de santé moderne réunissant urgences, maternité, consultations et spécialités, avec un plateau technique performant et un accompagnement humain empreint de compassion.", "14-hopital-vision25.jpg.jpeg"],
      ["12", "La Banque de la Vision 25", "Un levier d’autonomisation économique favorisant l’épargne, les transactions sécurisées et le financement de l’entrepreneuriat local.", "12-banque-vision25.jpg.jpeg"],
      ["13", "Le Mall commercial", "Un espace de proximité regroupant un supermarché, une pharmacie, une station-service, des boutiques variées et un vaste parking.", "16-mall-commercial.jpg.jpeg"],
    ],
  },
  {
    number: "05", title: "Autonomie, gouvernance et cadre de vie", intro: "Bâtir un environnement durable et organisé",
    items: [
      ["14", "Centrale énergétique solaire", "Un parc photovoltaïque destiné à garantir l’autosuffisance énergétique durable de l’ensemble du complexe.", "17-central-energetique.jpg.jpeg"],
      ["15", "Forage industriel & adduction d’eau potable", "Un château d’eau, des cuves inox, une unité de filtration et un point d’eau communautaire pour assurer l’autonomie hydraulique de la cité et des riverains.", "13-station-forage.jpg.jpeg"],
      ["16", "Siège administratif (R+4)", "Un immeuble moderne de cinq niveaux avec jardin sur le toit, conçu pour garantir une gestion fluide et transparente.", "18-siege-vision25.jpg.jpeg"],
      ["17", "Zone résidentielle", "Un quartier sécurisé de villas, maisons et appartements avec espaces verts, aire de jeux, parking et chapelle de proximité.", "19-zone-residentiel.jpg.jpeg"],
    ],
  },
] as const;

export default function Vision25ProjectPage() {
  return (
    <main className="v25-page">
      <section className="v25-hero">
        <img className="v25-hero-logo" src="/01-logo-vision25.jpg.jpeg" alt="Emblème de la Vision 25" />
        <div className="v25-hero-copy">
          <span className="v25-kicker">MAISON CHARISMATIQUE DE LA 2NDE GLOIRE présente</span>
          <h1>VISION <em>25</em></h1>
          <p className="v25-subtitle">Une Cité Intégrée pour le Réveil Spirituel et le Développement Holistique</p>
          <p className="v25-motto">VISER · POSSÉDER · DOMINER</p>
          <a className="v25-hero-link" href="#presentation">Découvrir le projet <span>↓</span></a>
        </div>
      </section>

      <section className="v25-founder" id="presentation">
        <div className="v25-founder-image"><img src="/02-fondateur.jpg.jpeg" alt="Révérend Prophète International FEA BENIDEDIEU, fondateur de la Vision 25" /></div>
        <div className="v25-founder-copy">
          <span className="v25-eyebrow">LE MOT DU FONDATEUR</span>
          <h2>Édifier un monument de foi pour la transformation globale</h2>
          <blockquote>« Lorsque Dieu dépose une vision dans le cœur d’un homme, Il y associe toujours une provision et une stratégie pour son accomplissement. La Vision 25 est née d’un fardeau profond : voir un réveil spirituel authentique, puissant et durable embraser notre nation et s’étendre jusqu’aux extrémités de la terre. »</blockquote>
          <p>Un réveil véritable a vocation à transformer l’homme dans sa globalité — esprit, âme et corps. Ensemble, bâtissons dès aujourd’hui ce monument de foi pour la gloire de Dieu et le bien-être de l’humanité.</p>
          <strong>Révérend Prophète International FEA BENIDEDIEU</strong>
          <small>Fondateur de la Vision 25</small>
        </div>
      </section>

      <section className="v25-overview">
        <div className="v25-section-heading">
          <span className="v25-eyebrow">INTRODUCTION & GENÈSE DU PROJET</span>
          <h2>Un écosystème complet sur <em>7 hectares</em></h2>
          <p>Une cité intégrée qui dépasse le simple complexe cultuel pour proposer un écosystème spirituel, éducatif, sanitaire, médiatique et économique.</p>
        </div>
        <div className="v25-overview-grid">
          <div className="v25-overview-copy">
            <article><b>01 / L’HOMME TOUT ENTIER</b><p>Une vision conçue pour répondre harmonieusement aux besoins de l’esprit, de l’âme et du corps.</p></article>
            <article><b>02 / UNE ARCHITECTURE SYMBOLIQUE</b><p>Au cœur du domaine, un grand temple dessiné en forme de croix, autour duquel s’articulent 17 infrastructures interconnectées.</p></article>
            <article><b>03 / UN IMPACT DURABLE</b><p>Un foyer de réveil et de développement au service des familles, de la nation et des nations.</p></article>
          </div>
          <figure className="v25-plan"><img src="/03-plan-masse.jpg.jpeg" alt="Plan masse et vue aérienne globale du complexe Vision 25" /><figcaption>Plan masse et vue aérienne globale du complexe — temple en forme de croix.</figcaption></figure>
        </div>
      </section>

      <section className="v25-poles">
        <div className="v25-section-heading">
          <span className="v25-eyebrow">LES 17 COMPOSANTES</span>
          <h2>Une vision, cinq pôles complémentaires</h2>
          <p>Chaque infrastructure participe à une même ambition : accompagner l’être humain et contribuer à la transformation de la société.</p>
        </div>
        {poles.map((pole) => (
          <section className="v25-pole" key={pole.number}>
            <header className="v25-pole-heading"><span>{pole.number}</span><div><small>{pole.intro}</small><h3>{pole.title}</h3></div></header>
            <div className="v25-components">
              {pole.items.map(([number, title, description, image]) => (
                <article className={image ? "v25-component" : "v25-component v25-component-text"} key={number}>
                  {image && <div className="v25-component-image"><img src={`/${image}`} alt={title} loading="lazy" /></div>}
                  <div className="v25-component-copy"><span>COMPOSANTE {number}</span><h4>{title}</h4><p>{description}</p></div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </section>

      <section className="v25-synergy">
        <div className="v25-section-heading">
          <span className="v25-eyebrow">UNE CITÉ, UNE SYNERGIE</span>
          <h2>Un parcours de vie complet</h2>
          <p>De l’enfance à l’âge adulte, les infrastructures sont pensées pour se renforcer mutuellement : apprendre, se former, se soigner, entreprendre, habiter, prier et rayonner par les médias.</p>
        </div>
        <figure><img src="/20-schema de synergie-vision25.jpg.jpeg" alt="Schéma de synergie des infrastructures de la Vision 25" loading="lazy" /><figcaption>Schéma de synergie de la Vision 25</figcaption></figure>
        <div className="v25-summary-image"><img src="/21-recap-vision25.jpg.jpeg" alt="Récapitulatif visuel de la Vision 25" loading="lazy" /></div>
      </section>

      <section className="v25-join">
        <span className="v25-eyebrow">PRENDRE PART À LA VISION</span>
        <h2>Rejoignez la Vision 25</h2>
        <p>Que vous soyez fidèle, étudiant, parent d’élève, professionnel de santé, entrepreneur ou partenaire institutionnel, votre place est au cœur de cette œuvre.</p>
        <div className="v25-join-steps"><article><b>01</b><h3>Visiter</h3><p>Découvrez le domaine, les espaces de prière et les infrastructures du projet.</p></article><article><b>02</b><h3>S’inscrire</h3><p>Rejoignez les initiatives éducatives et les programmes de la Vision 25.</p></article><article><b>03</b><h3>Bâtir ensemble</h3><p>Contribuez comme partenaire financier, technique ou institutionnel.</p></article></div>
        <a href="/vision-25/je-m-engage" className="v25-join-link">Découvrir comment s’engager <span>→</span></a>
      </section>
      <footer className="v25-footer">VISION 25 — « L’aigle a pris son envol pour transformer des vies. »<br /><a href="/">Retour à l’accueil MC2G</a></footer>
    </main>
  );
}
