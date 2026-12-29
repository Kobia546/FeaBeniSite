export const metadata = {
  title: "Contact | MC2G Église en Ligne",
  description: "Coordonnées officielles de la Maison Charismatique de la 2nde Gloire.",
};

export default function ContactPage() {
  return (
    <main className="mc-contact-page">
      <header className="mc-contact-hero">
        <p>MAISON CHARISMATIQUE DE LA 2NDE GLOIRE</p>
        <h1>Contact</h1>
        <span>Nous sommes à votre écoute.</span>
      </header>
      <section className="mc-contact-cards" aria-label="Coordonnées de contact">
        <article className="mc-contact-card">
          <span aria-hidden="true">✉</span>
          <h2>Mail</h2>
          <a href="mailto:mc2g@feabenidedieu.org">mc2g@feabenidedieu.org</a>
        </article>
        <article className="mc-contact-card">
          <span aria-hidden="true">☎</span>
          <h2>Téléphone</h2>
          <a href="tel:+2250708170217">+ (225) 07 08 17 02 17</a>
        </article>
        <article className="mc-contact-card">
          <span aria-hidden="true">⌖</span>
          <h2>Adresse</h2>
          <p>23 BP 1234 ABIDJAN 23</p>
        </article>
      </section>
      <div className="mc-contact-actions">
        <a href="https://wa.me/2250708170217" target="_blank" rel="noreferrer">Nous écrire sur WhatsApp</a>
        <a href="/">Retour à l'accueil</a>
      </div>
    </main>
  );
}
