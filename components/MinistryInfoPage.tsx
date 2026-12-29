import Link from "next/link";

type MinistryInfoPageProps = {
  eyebrow: string;
  title: string;
  description: string;
  details: string[];
  actionLabel: string;
  actionHref: string;
};

export default function MinistryInfoPage({ eyebrow, title, description, details, actionLabel, actionHref }: MinistryInfoPageProps) {
  return (
    <main className="mc-nav-feature-page mc-ministry-info-page">
      <p className="mc-nav-feature-eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p>{description}</p>
      <section className="mc-ministry-info-card">
        <h2>À propos de cette rubrique</h2>
        <ul>{details.map(detail => <li key={detail}>{detail}</li>)}</ul>
        <p className="mc-ministry-info-note">Les informations pratiques et les prochaines activités seront communiquées par l’équipe MC2G au fur et à mesure de leur publication.</p>
        <div className="mc-nav-feature-actions">
          <Link href={actionHref}>{actionLabel} →</Link>
          <Link href="/contact">Contacter la MC2G</Link>
        </div>
      </section>
    </main>
  );
}
