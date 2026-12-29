export const metadata = {
  title: "Biographie du Révérend FEA BENIDEDIEU | MC2G",
  description: "Présentation du Révérend FEA BENIDEDIEU, fondateur et pasteur principal de la Maison Charismatique de la Seconde Gloire.",
};

const programs = [
  {
    title: "Les programmes Miracles",
    description: "Croisades nationales et internationales sur une semaine (Abidjan Miracles, Lomé Miracles, Bruxelles Miracle, etc).",
  },
  {
    title: "De la pâque à la pentecôte",
    description: "Temps annuel de 50 jours de jeûne et prière.",
  },
  {
    title: "Ciel Ouvert",
    description: "Temps de prière de 14 jours.",
  },
];

export default function BiographiePage() {
  return (
    <main className="mc-biography-page">
      <header className="mc-biography-hero">
        <p className="mc-biography-eyebrow">MAISON CHARISMATIQUE DE LA 2NDE GLOIRE</p>
        <h1>BIOGRAPHIE</h1>
        <p>Prophète - Évangéliste FEA BENIDEDIEU</p>
      </header>

      <article className="mc-biography-content">
        <aside className="mc-biography-photo-wrap">
          <img className="mc-biography-photo" src="/images/fea-benidedieu.jpeg.jpeg" alt="Révérend FEA BENIDEDIEU" />
        </aside>
        <p>
          De nationalité Américaine et père de 04 enfants, le Révérend <strong>FEA BENIDEDIEU</strong> est comptable de formation académique.
        </p>
        <p>
          Il est fondateur et pasteur principal des églises Maison Charismatique de la Seconde Gloire, établies en Afrique (Côte d'Ivoire, Sénégal, Cameroun, etc) en Amérique (USA, Canada) et en Europe (France, Belgique, en Angleterre).
        </p>
        <p>
          Il débute le ministère peu avant les années 2000 en s'engageant dans les campagnes d'évangélisation dans les villes et villages de côte d'Ivoire en collaboration avec des églises locales des Assemblées de Dieu, Méthodistes, Pentecôtes et bien d'autres.
        </p>
        <p>
          Il fonde en 2000 le Centre International Chrétien d'Abidjan qui devient en 2014 sur recommandation du Seigneur, La Maison Charismatique de la Seconde Gloire.
        </p>
        <p>
          Il est consacré en qualité de Prophète des nations en 2005 et ordonné dans le mandat d'Évangéliste International en 2023.
        </p>
        <p>
          Homme de réveil, de prière et de jeûne, il a pour fardeau et passion le salut des âmes.
        </p>
        <p>
          Il est adepte du travail bien fait et du goût de l'effort avec à l'actif de nombreux programmes d'évangélisation et d'impactation dont :
        </p>

        <ul className="mc-biography-programs">
          {programs.map((program) => (
            <li key={program.title}>
              <strong>{program.title} :</strong> {program.description}
            </li>
          ))}
        </ul>

        <p>
          Il a œuvré dans de nombreuses institutions et organisations chrétiennes pour le réveil et l'évangélisation au plan national et international.
        </p>
        <p>
          Il a fondé en 2019 le mouvement « Allons pour le Réveil » regroupement de plus d'un millier de pasteurs pour l'équipement des serviteurs de Dieu et l'évangélisation des populations.
        </p>
        <p>
          Il est écrivain, producteur d'œuvres discographiques chrétiennes, conférencier et formateur.
        </p>
        <p>
          Il œuvre également dans le social en tant que parrain de plusieurs ONG à vocation caritatives.
        </p>

        <a className="mc-biography-back" href="/">← Retour à l'accueil</a>
      </article>
    </main>
  );
}
