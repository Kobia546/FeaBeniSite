import Link from "next/link";
import FeaMembershipForm from "@/components/FeaMembershipForm";

export const metadata = {
  title: "FEA BENIDEDIEU Ministries | Présentation institutionnelle",
  description: "Découvrez la vision, les missions, les programmes, les engagements et les moyens d’action de FEA BENIDEDIEU Ministries.",
};

const foundations = [
  ["La Parole de Dieu", "Fondement de tout enseignement et de toute décision."],
  ["La prière", "Un autel d’intercession permanent pour les familles, la Côte d’Ivoire et les nations."],
  ["Le Saint-Esprit", "Source de la puissance : guérisons, délivrances, miracles et prophéties."],
  ["L’unité, l’ordre et le service", "Respect des rôles, esprit d’équipe et service désintéressé des personnes."],
];
const missions = [
  ["Proclamer l’Évangile", "Avec clarté et puissance : un message centré sur la croix, le salut et l’action du Saint-Esprit."],
  ["Impacter les vies", "Par la démonstration de la puissance de Dieu : guérisons, délivrances et miracles."],
  ["Équiper les disciples", "Par l’enseignement, les séminaires et l’accompagnement pastoral, pour équiper des disciples et des responsables fiables."],
  ["Restaurer familles et destinées", "Programmes dédiés aux couples, aux jeunes et aux foyers."],
  ["Agir socialement", "Soutien aux personnes vulnérables et engagement communautaire."],
];
const churchPrograms = [
  ["De la Pâque à la Pentecôte", "Consécration de 50 jours : prière intense, enseignement biblique et recherche de la présence du Saint-Esprit.", "Annuelle · 50 jours"],
  ["Programmes Miracles", "Campagnes d’évangélisation, prière pour les malades, puissance de Dieu et formation des pasteurs.", "Annuelle · 5 jours"],
  ["Mon sang est amer en Christ", "Délivrance et restauration, centrées sur la puissance de la croix et le sang de Jésus-Christ.", "14 jours"],
  ["École des prophètes", "Formation spirituelle et ministérielle, avec encadrement et objectifs définis.", "Cycles de formation"],
];
const socialPrograms = [
  ["Soutien aux personnes vulnérables", "Aide aux veuves, orphelins, malades et familles en difficulté.", "Continue, actions ponctuelles"],
  ["Restauration des familles", "Programmes dédiés aux couples, aux foyers et à l’éducation des enfants.", "Cycles et séminaires"],
  ["Accompagnement des jeunes", "Orientation, vocations suscitées, formation et insertion.", "Rencontres régulières"],
  ["Réussite et développement", "Séminaires et mentorat pour la réussite professionnelle et l’entrepreneuriat.", "Selon calendrier"],
  ["ONG et Fondation", "Structures d’action humanitaire et sociale à portée élargie (en projet).", "Selon les projets"],
  ["Dîner annuel des partenaires", "Présentation du Ministère, échanges et mobilisation des soutiens.", "Annuel"],
];
const audiences = ["Hommes et femmes, couples et foyers", "Enfants, adolescents, jeunes, adultes et seniors", "Célibataires, parents, étudiants, salariés et entrepreneurs", "Leaders, pasteurs et personnes fragiles", "Côte d’Ivoire, Afrique et reste du monde", "Chrétiens de toutes dénominations, chercheurs de Dieu et non-croyants"];
const memberTypes = [
  ["Membre actif", "Personne qui adhère à la vision et participe régulièrement à la vie du Ministère.", ["Participe aux programmes et aux formations", "Sert dans un service ou une cellule", "Contribue par offrandes et dons volontaires"], "Engagement régulier"],
  ["Partenaire particulier", "Personne physique qui soutient la mission par un appui ciblé ou régulier.", ["Soutien financier, matériel ou de compétences", "Peut rejoindre le Conseil des 120", "Prière et relais de la vision"], "Soutien choisi"],
  ["Partenaire institutionnel", "Personne morale (entreprise, église, ONG, organisation) qui soutient la mission par un appui ciblé ou régulier.", ["Soutien financier, matériel ou de compétences", "Peut rejoindre le Conseil des 120", "Prière et relais de la vision"], "Soutien choisi"],
];

export default function MinisterePage() {
  return (
    <main className="fea-page" id="top">
      <section className="fea-hero">
        <div className="fea-hero-mark"><img src="/LOGO%20DOR%C3%89.png" alt="Emblème FEA BENIDEDIEU Ministries" /></div>
        <div className="fea-hero-copy">
          <p className="fea-kicker">PRÉSENTATION INSTITUTIONNELLE</p>
          <h1>FEA BENIDEDIEU <span>Ministries</span></h1>
          <p className="fea-tagline">Des vies touchées, des nations réveillées.</p>
          <p className="fea-intro">Un ministère de la Parole, de la prière et de la consécration, ouvert aux personnes, communautés et partenaires qui souhaitent découvrir, suivre, servir ou soutenir la mission.</p>
          <div className="fea-hero-actions"><a href="#vision">Découvrir la vision <span>↓</span></a><a href="#adhesion">Rejoindre la mission</a></div>
        </div>
        <div className="fea-hero-verse">« Tout est possible à celui qui croit. »<small>Marc 9:23</small></div>
      </section>

      <section className="fea-section fea-intro-grid">
        <div><p className="fea-kicker">LE MINISTÈRE</p><h2>Une plateforme ministérielle portée par une vision</h2>
          <p>FEA BENIDEDIEU Ministries est la plateforme ministérielle du Prophète Évangéliste FEA BENIDEDIEU, fondateur de la Maison Charismatique de la Seconde Gloire (MC2G). Le siège social du Ministère est situé aux États-Unis d’Amérique.</p>
          <p>Le Ministère porte un message de réveil, de guérison, de délivrance et de miracles. Il s’adresse à toute personne, communauté ou partenaire, sans obligation d’appartenir à l’Église MC2G.</p>
        </div>
        <div className="fea-facts"><article><strong>≈ 30 ans</strong><span>de ministère de la Parole, de la prière et de la consécration</span></article><article><strong>4 programmes</strong><span>phares rythmant l’année spirituelle du Ministère</span></article><article><strong>Les nations</strong><span>Une mission qui révèle, alerte et oriente les nations.</span></article></div>
      </section>

      <section className="fea-section" id="histoire"><p className="fea-kicker">NOTRE PARCOURS</p><h2>D’une vision de prière à un ministère de nations</h2>
        <div className="fea-timeline">{[["L’appel","Née dans la prière, portée par le Prophète Évangéliste FEA BENIDEDIEU, appelé par le Seigneur Jésus-Christ."],["FEAB Ministries","Le point de départ : évangélisation, réveil, délivrance et actions à impact social et spirituel."],["CICA","Le Centre International Chrétien d’Abidjan : le ministère suscite l’Église et ses premières années d’implantation et de structuration."],["MC2G","La Maison Charismatique de la Seconde Gloire : église apostolique en expansion à Yopougon, fruit du ministère."],["Rayonnement","Campagnes, conférences et croisades dans plusieurs nations ; des millions de vies touchées."]].map(([title,body],i)=><article key={title}><b>0{i+1}</b><h3>{title}</h3><p>{body}</p></article>)}</div>
        <p className="fea-highlight">Tout a commencé par FEA BENIDEDIEU Ministries : évangélisation, réveil, délivrance, naissance de l’Église et actions à impact social et spirituel.</p>
      </section>

      <section className="fea-leader"><div className="fea-leader-photo"><img src="/images/fea-benidedieu.jpeg.jpeg" alt="Prophète Évangéliste FEA BENIDEDIEU" /></div><div><p className="fea-kicker">LE LEADER</p><h2>Le Prophète Évangéliste FEA BENIDEDIEU</h2><ul><li>Fondateur et Pasteur Principal de la MC2G</li><li>Leader de FEA BENIDEDIEU Ministries</li><li>Époux du Pasteur Natacha Konan</li></ul><h3>Un appel et un ministère</h3><p>Un ministère de prière et de consécration, qui a touché plusieurs nations par des campagnes et croisades.</p><h3>Des fruits visibles</h3><p>Conversions, guérisons, restaurations de familles et de nations, vocations suscitées : des millions de vies restaurées.</p><h3>Une conviction</h3><p>Quand la Parole est proclamée avec foi et que le Saint-Esprit agit, les destinées et les nations sont impactées.</p></div></section>

      <section className="fea-section" id="vision"><p className="fea-kicker">NOTRE VISION</p><h2>Établir un réveil spirituel profond, authentique et durable dans les nations</h2><p className="fea-lead">Conduire les générations à une relation vivante avec Jésus-Christ, par la prédication du plein évangile et la démonstration de la puissance de Dieu : guérisons, délivrances et miracles.</p>
        <div className="fea-card-grid three"><article><h3>Le plein évangile</h3><p>Un message centré sur la croix, le salut et l’action du Saint-Esprit.</p></article><article><h3>La puissance de Dieu</h3><p>Guérisons, délivrances et miracles pour des vies restaurées.</p></article><article><h3>Les générations et les nations</h3><p>Le réveil des générations et l’impact des nations par l’Évangile.</p></article></div>
        <a className="fea-vision-backtop" href="#top" aria-label="Remonter en haut de la page"><span>↑</span> Remonter en haut</a>
      </section>

      <section className="fea-section fea-soft"><p className="fea-kicker">NOS FONDEMENTS</p><h2>Les fondements et valeurs du Ministère</h2><div className="fea-card-grid">{foundations.map(([title,body])=><article key={title}><h3>{title}</h3><p>{body}</p></article>)}</div></section>

      <section className="fea-section"><p className="fea-kicker">NOS OBJECTIFS</p><h2>Impacter les vies par le plein évangile et la puissance de Dieu</h2><p className="fea-lead">À travers une plateforme ministérielle structurée, crédible et accessible qui diffuse le message du Prophète.</p><div className="fea-card-grid three"><article><h3>Identité</h3><p>Porter le plein évangile avec une identité ministérielle claire, distincte de l’Église MC2G, et doter le Ministère d’une charte, de contacts et d’outils officiels.</p></article><article><h3>Rayonnement</h3><p>Rendre le plein évangile et la puissance de Dieu accessibles à des publics divers, gagner des nations pour Christ et équiper des leaders internationaux.</p></article><article><h3>Durabilité</h3><p>Installer des équipes, des procédures et des moyens pérennes au service des vies touchées, diversifier les ressources et assurer la transparence financière.</p></article></div></section>

      <section className="fea-section fea-dark"><p className="fea-kicker">NOS MISSIONS</p><h2>Cinq missions au service des vies et des nations</h2><div className="fea-card-grid">{missions.map(([title,body])=><article key={title}><h3>{title}</h3><p>{body}</p></article>)}</div></section>

      <section className="fea-section"><p className="fea-kicker">À QUI NOUS NOUS ADRESSONS</p><h2>Un ministère ouvert à tous</h2><p className="fea-lead">Aucune appartenance à la MC2G n’est requise. Le Ministère accueille les personnes et organisations qui souhaitent découvrir, suivre, servir ou soutenir la mission.</p><ul className="fea-audience">{audiences.map(item=><li key={item}>{item}</li>)}</ul></section>

      <section className="fea-section fea-soft" id="programmes"><p className="fea-kicker">ACTIVITÉS DU MINISTÈRE</p><h2>Programmes ecclésiastiques phares</h2><div className="fea-program-list">{churchPrograms.map(([name,body,period])=><article key={name}><div><h3>{name}</h3><p>{body}</p></div><strong>{period}</strong></article>)}</div><h2 className="fea-subheading">Activités sociales et communautaires</h2><div className="fea-card-grid three">{socialPrograms.map(([name,body,period])=><article key={name}><h3>{name}</h3><p>{body}</p><small>Périodicité : {period}</small></article>)}</div></section>

      <section className="fea-section"><p className="fea-kicker">COMMUNICATION ET RAYONNEMENT</p><h2>Le Groupe Plume d’Or : médias, édition et production</h2><p className="fea-lead">Le Groupe Plume d’Or fédère la radio, la télévision, l’édition et la production audiovisuelle : quatre entités au service de la diffusion du message du Prophète.</p><div className="fea-card-grid four"><article><h3>Radio Bonne Nouvelle</h3><p>Antenne de proximité : enseignements, prière, témoignages et émissions du Ministère, en direct et en relais.</p></article><article><h3>Christ pour les Nations TV</h3><p>Chaîne de télévision : diffusion des programmes, croisades et émissions du Ministère, au niveau national puis international.</p></article><article><h3>Plume d’Or Édition</h3><p>Livres, brochures et séries d’enseignement : les messages du Prophète mis par écrit pour lecteurs, églises et librairies.</p></article><article><h3>Plume d’Or Production</h3><p>Conception et réalisation d’émissions, captations de programmes et de croisades, capsules vidéo.</p></article></div>
        <div className="fea-digital"><h3>Présence digitale et relation directe</h3><p>Le Ministère est présent sur Facebook, YouTube, TikTok, Instagram, X, Snapchat, Telegram, WhatsApp et LinkedIn. Il dispose également de l’application FEA BENIDEDIEU Ministries et de son site internet.</p></div>
      </section>

      <section className="fea-section fea-soft" id="adhesion"><p className="fea-kicker">ADHÉSION ET ENGAGEMENT</p><h2>Une adhésion libre, volontaire et sans condition</h2><p className="fea-lead">Toute personne ou organisation peut découvrir, suivre, servir ou soutenir la mission, librement et à son rythme. L’adhésion au Ministère n’est pas conditionnée par l’appartenance à l’Église.</p><div className="fea-steps">{[["01","Découvrir","Suivre le Ministère par les médias, l’application et les programmes ouverts."],["02","S’inscrire","Remplir une fiche d’adhésion et consentir à être recontacté. À l’inscription, le membre bénéficie d’une carte de membre."],["03","S’engager","Choisir son niveau : membre actif, partenaire particulier ou institutionnel."],["04","Servir et grandir","Rejoindre un service, une formation ou une cellule ; contribuer librement."]].map(([number,title,body])=><article key={number}><b>{number}</b><h3>{title}</h3><p>{body}</p></article>)}</div><div className="fea-card-grid three">{memberTypes.map(([title,body,items,level])=><article key={String(title)}><h3>{title}</h3><p>{body}</p><ul>{Array.isArray(items) ? items.map((item: string)=><li key={item}>{item}</li>) : null}</ul><small>Niveau d’engagement : {level}</small></article>)}</div><FeaMembershipForm /></section>

      <section className="fea-section"><p className="fea-kicker">MOYENS D’ACTION</p><h2>Un financement volontaire, traçable et transparent</h2><div className="fea-card-grid three"><article><h3>Offrandes et dons volontaires</h3><p>Contributions libres des membres et amis du Ministère, données avec joie, sans contrainte.</p></article><article><h3>Dons spéciaux du Conseil des 120</h3><p>Des membres actifs ou partenaires, sans limite de nombre, engagés pour un apport financier et matériel spécial, par une contribution annuelle.</p></article><article><h3>Gestion et redevabilité</h3><p>Comptes et budgets distincts de l’Église, justificatifs, rapports périodiques aux partenaires, dons affectés à des projets précis.</p></article></div><p className="fea-important-note">Les contributions n’ouvrent droit à aucun privilège spirituel ni promesse de résultat : elles expriment un engagement libre au service de la mission.</p></section>

      <section className="fea-contact"><div><p className="fea-kicker">PRENDRE CONTACT</p><h2>Ensemble, pour des vies touchées et des nations réveillées</h2><p>Pour découvrir les activités, demander des informations, proposer un partenariat ou soutenir la mission, contactez FEA BENIDEDIEU Ministries.</p><p><strong>Adresse indiquée dans la présentation :</strong> Yopougon, Quartier Millionnaire, Abidjan.</p></div><div className="fea-contact-actions"><a href="mailto:ministerefeabenidedieu@feabenidedieu.org">ministerefeabenidedieu@feabenidedieu.org</a><a href="https://feabenidedieu.org" target="_blank" rel="noreferrer">Visiter feabenidedieu.org ↗</a><Link href="/contact">Contacter la MC2G</Link></div></section>
      <p className="fea-closing">« Quand il n’y a pas de vision, le peuple est sans frein. » — Proverbes 29:18</p>
    </main>
  );
}
