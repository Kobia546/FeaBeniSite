export const metadata = {
  title: "Radio Bonne Nouvelle 103.6 FM | MC2G",
  description: "Radio Bonne Nouvelle, le canal de la grandeur. Radio chrétienne communautaire basée à Yamoussoukro, 103.6 FM.",
};

const contactItems = [
  { label: "Téléphone 1", value: "27 30 65 94 56", href: "tel:+2252730659456" },
  { label: "Téléphone 2", value: "07 58 98 88 37", href: "tel:+2250758988837" },
  { label: "Téléphone 3", value: "07 00 00 87 88", href: "tel:+2250700008788" },
];

const services = [
  ["Spots publicitaires radio", "Diffusez des messages courts et impactants pour accroître votre visibilité auprès de notre audience."],
  ["Parrainage d’émissions", "Associez votre marque à des programmes ciblés pour renforcer votre image et votre notoriété."],
  ["Annonces et communiqués", "Faites relayer vos informations, activités et messages institutionnels auprès du public."],
  ["Couverture médiatique d’événements", "Valorisez vos événements à travers des reportages, directs et diffusions dédiées."],
  ["Interviews et plateaux spéciaux", "Mettez en avant vos experts, dirigeants ou initiatives dans des formats crédibles et engageants."],
  ["Production de contenus audio", "Conception et réalisation de contenus sonores professionnels adaptés à vos objectifs de communication."],
];

const programs = [
  "Prédications et enseignements",
  "Musique gospel et variétés",
  "Débats et magazines thématiques",
  "Émissions jeunesse et famille",
  "Programmes communautaires et locaux",
  "Divertissements",
];

export default function RadioPage() {
  return (
    <main style={{ color: "#173124", background: "#f7f8f4" }}>
      <section style={{ background: "linear-gradient(125deg,#102d20,#1f5135)", color: "#fff", padding: "clamp(38px,7vw,76px) 20px" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,320px),1fr))", gap: 34, alignItems: "center" }}>
          <div>
            <p style={{ color: "#d7e7c7", fontWeight: 800, letterSpacing: 2, fontSize: 12 }}>YAMOUSSOUKRO · CÔTE D’IVOIRE</p>
            <h1 style={{ fontSize: "clamp(38px,6vw,64px)", lineHeight: 1.04, fontWeight: 950, margin: "14px 0" }}>RADIO BONNE NOUVELLE</h1>
            <p style={{ fontSize: 23, fontWeight: 800, color: "#e5edc9" }}>103.6 FM</p>
            <p style={{ fontSize: 20, fontWeight: 750, marginTop: 14 }}>Le canal de la grandeur</p>
            <p style={{ maxWidth: 620, lineHeight: 1.8, color: "#edf4eb", marginTop: 16 }}>Une radio chrétienne moderne, proche des populations et porteuse d’espérance pour un développement promoteur de Yamoussoukro.</p>
            <a href="#ecouter" style={{ display: "inline-flex", marginTop: 25, background: "#e4e9c7", color: "#173124", padding: "13px 23px", borderRadius: 9, fontWeight: 900, textDecoration: "none" }}>Écouter en direct ↓</a>
          </div>
          <div style={{ background: "#fff", padding: 18, borderRadius: 22, textAlign: "center" }}>
            <img src="/logo%20radio.jpeg" alt="Logo officiel Radio Bonne Nouvelle 103.6 FM" style={{ width: "100%", maxWidth: 430, maxHeight: 360, objectFit: "contain" }} />
          </div>
        </div>
      </section>

      <section id="ecouter" style={{ maxWidth: 1120, margin: "0 auto", padding: "54px 20px 20px" }}>
        <div style={{ textAlign: "center", maxWidth: 720, margin: "0 auto 25px" }}>
          <p style={{ color: "#64805e", fontWeight: 900, letterSpacing: 2, fontSize: 12 }}>EN DIRECT</p>
          <h2 style={{ fontSize: "clamp(28px,4vw,40px)", color: "#173124", fontWeight: 900 }}>Écoutez Radio Bonne Nouvelle</h2>
          <p style={{ color: "#64756a", lineHeight: 1.7 }}>Retrouvez votre radio en ligne. Lancez la lecture depuis le lecteur ci-dessous.</p>
        </div>
        <div style={{ maxWidth: 820, margin: "0 auto", overflow: "hidden", borderRadius: 18, background: "#111827", border: "1px solid #d4decf", boxShadow: "0 16px 40px rgba(20,50,30,.12)" }}>
          <iframe title="Radio Bonne Nouvelle 103.6 FM - Écoute en direct" src="https://a4.asurahosting.com/public/radio_bonne_nouvelle" loading="eager" allow="autoplay" style={{ display: "block", width: "100%", height: 430, border: 0, background: "#111827" }} />
        </div>
        <p style={{ textAlign: "center", color: "#718078", fontSize: 13, marginTop: 12 }}>Si la lecture ne démarre pas automatiquement, appuyez sur Lecture dans le lecteur.</p>
      </section>

      <section style={{ maxWidth: 1120, margin: "0 auto", padding: "48px 20px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))", gap: 30, alignItems: "start" }}>
          <div>
            <p style={{ color: "#64805e", fontWeight: 900, letterSpacing: 2, fontSize: 12 }}>QUI SOMMES-NOUS ?</p>
            <h2 style={{ fontSize: 32, color: "#173124", fontWeight: 900, margin: "8px 0 16px" }}>Présentation de la radio</h2>
            <p style={{ lineHeight: 1.85, color: "#53645a" }}>Radio Bonne Nouvelle est une radio confessionnelle chrétienne implantée à Yamoussoukro, dédiée à la diffusion de contenus édifiants, utiles et inspirants. Elle se positionne comme un média chrétien au service des communautés, contribuant activement au développement local du district de Yamoussoukro.</p>
            <p style={{ lineHeight: 1.85, color: "#53645a", marginTop: 12 }}>Sa programmation est principalement en français, avec une ouverture aux langues locales, notamment le baoulé, afin de renforcer la proximité avec les auditeurs.</p>
            <p style={{ lineHeight: 1.85, color: "#53645a", marginTop: 12 }}>La radio s’adresse aux jeunes et adultes de 15 à 60 ans, aux familles, travailleurs, entrepreneurs et leaders communautaires.</p>
          </div>
          <div style={{ background: "#eaf0e5", padding: 26, borderRadius: 18 }}>
            <h2 style={{ color: "#173124", fontSize: 25, fontWeight: 900 }}>Notre mission</h2>
            <p style={{ lineHeight: 1.8, marginTop: 12, color: "#53645a" }}>Diffuser un message fondé sur l’amour de Dieu et la Bonne Nouvelle du salut, à travers une programmation structurée, accessible et de qualité.</p>
            <p style={{ lineHeight: 1.8, marginTop: 12, color: "#53645a" }}>La radio œuvre à l’édification spirituelle, au développement local, à la promotion des valeurs citoyennes, de la culture et des atouts de la région, ainsi qu’au renforcement de la cohésion sociale à Yamoussoukro.</p>
          </div>
        </div>
      </section>

      <section style={{ background: "#fff", padding: "52px 20px" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 28 }}>
            <p style={{ color: "#64805e", fontWeight: 900, letterSpacing: 2, fontSize: 12 }}>NOTRE ANTENNE</p>
            <h2 style={{ fontSize: 34, color: "#173124", fontWeight: 900 }}>Une programmation pour tous</h2>
            <p style={{ color: "#64756a", marginTop: 10 }}>Une radio confessionnelle à vocation communautaire, ouverte à tous.</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,260px),1fr))", gap: 14 }}>
            {programs.map((item, i) => <div key={item} style={{ background: "#f2f5ef", padding: "18px 20px", borderRadius: 12, fontWeight: 800, color: "#294b35" }}><span style={{ color: "#79966b", marginRight: 10 }}>0{i + 1}</span>{item}</div>)}
          </div>
        </div>
      </section>

      <section style={{ maxWidth: 1120, margin: "0 auto", padding: "54px 20px" }}>
        <div style={{ textAlign: "center", marginBottom: 30 }}>
          <p style={{ color: "#64805e", fontWeight: 900, letterSpacing: 2, fontSize: 12 }}>ACCOMPAGNER ET INFORMER</p>
          <h2 style={{ fontSize: 34, color: "#173124", fontWeight: 900 }}>Nos objectifs</h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,230px),1fr))", gap: 18 }}>
          {[
            ["Promouvoir", "Promouvoir les valeurs chrétiennes et humaines."],
            ["Éduquer", "Éduquer et informer sainement, avec une information fiable et éducative."],
            ["Inspirer", "Inspirer des vies et des communautés par des contenus porteurs d’espoir."],
            ["Accompagner", "Accompagner les familles, les jeunes et les institutions."],
          ].map(([title, body]) => <article key={title} style={{ background: "#fff", border: "1px solid #e1e9dc", borderRadius: 16, padding: 22 }}><h3 style={{ fontSize: 20, color: "#31583b", fontWeight: 900 }}>{title}</h3><p style={{ color: "#64756a", lineHeight: 1.7, marginTop: 9 }}>{body}</p></article>)}
        </div>
      </section>

      <section style={{ background: "#eaf0e5", padding: "52px 20px" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,280px),1fr))", gap: 30 }}>
          <div>
            <p style={{ color: "#64805e", fontWeight: 900, letterSpacing: 2, fontSize: 12 }}>NOS ENGAGEMENTS</p>
            <h2 style={{ fontSize: 32, color: "#173124", fontWeight: 900 }}>Nos valeurs</h2>
            <ul style={{ lineHeight: 2.2, color: "#405849", fontWeight: 700, paddingLeft: 20, marginTop: 14 }}>
              <li>Foi et intégrité</li><li>Excellence et professionnalisme</li><li>Proximité et impact social</li><li>Respect, paix et responsabilité</li>
            </ul>
          </div>
          <div>
            <h2 style={{ fontSize: 27, color: "#173124", fontWeight: 900 }}>Notre credo éditorial</h2>
            <p style={{ color: "#53645a", lineHeight: 1.8, marginTop: 12 }}>Une radio confessionnelle à vocation communautaire : contenus édifiants, constructifs et responsables, langage accessible, chaleureux et inclusif, programmes chrétiens et programmes communautaires et locaux.</p>
          </div>
        </div>
      </section>

      <section style={{ maxWidth: 1120, margin: "0 auto", padding: "54px 20px" }}>
        <div style={{ textAlign: "center", marginBottom: 30 }}>
          <p style={{ color: "#64805e", fontWeight: 900, letterSpacing: 2, fontSize: 12 }}>PARTENAIRES ET ANNONCEURS</p>
          <h2 style={{ fontSize: 34, color: "#173124", fontWeight: 900 }}>Nos services</h2>
          <p style={{ color: "#64756a", marginTop: 10 }}>Des solutions de communication adaptées aux besoins des entreprises, institutions et organisations.</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))", gap: 16 }}>
          {services.map(([title, body]) => <article key={title} style={{ background: "#fff", border: "1px solid #e1e9dc", borderRadius: 15, padding: 22 }}><h3 style={{ color: "#31583b", fontSize: 19, fontWeight: 900 }}>{title}</h3><p style={{ color: "#64756a", lineHeight: 1.7, marginTop: 9 }}>{body}</p></article>)}
        </div>
        <div style={{ marginTop: 24, background: "#173d29", color: "#fff", borderRadius: 16, padding: 25 }}>
          <h3 style={{ fontSize: 22, fontWeight: 900 }}>Nos offres</h3>
          <p style={{ lineHeight: 1.8, marginTop: 8, color: "#e4eee3" }}>Offres à l’unité, au pack ou au partenariat. Tarifs accessibles et solutions variées pour renforcer votre visibilité.</p>
        </div>
      </section>

      <section style={{ background: "#173d29", color: "#fff", padding: "54px 20px" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,280px),1fr))", gap: 30, alignItems: "center" }}>
          <div>
            <p style={{ color: "#d4e3c8", fontWeight: 900, letterSpacing: 2, fontSize: 12 }}>RESTONS EN CONTACT</p>
            <h2 style={{ fontSize: 34, fontWeight: 900, marginTop: 8 }}>Coordonnées</h2>
            <p style={{ lineHeight: 1.8, color: "#e4eee3", marginTop: 12 }}>Yamoussoukro – Morofé, Totohébo – Carrefour Kami</p>
            <p style={{ color: "#e4eee3", marginTop: 8 }}>Email : <a href="mailto:radiobonnenouvelle@feabenidedieu.org" style={{ color: "#e4e9c7" }}>radiobonnenouvelle@feabenidedieu.org</a></p>
            <div style={{ display: "grid", gap: 10, marginTop: 18 }}>
              {contactItems.map(item => <a key={item.value} href={item.href} style={{ color: "#fff", fontWeight: 800, textDecoration: "none" }}>{item.value}</a>)}
            </div>
          </div>
          <div style={{ background: "#fff", color: "#173124", padding: 26, borderRadius: 18 }}>
            <h3 style={{ fontSize: 23, fontWeight: 900 }}>Faites connaître votre activité</h3>
            <p style={{ lineHeight: 1.7, color: "#64756a", marginTop: 10 }}>Contactez Radio Bonne Nouvelle pour vos annonces, campagnes publicitaires, interviews, partenariats ou couvertures médiatiques.</p>
            <a href="https://wa.me/2250700008788" target="_blank" rel="noreferrer" style={{ display: "inline-flex", marginTop: 18, background: "#245c3a", color: "#fff", padding: "13px 20px", borderRadius: 9, textDecoration: "none", fontWeight: 900 }}>Contacter la radio sur WhatsApp</a>
            <a href="mailto:radiobonnenouvelle@feabenidedieu.org" style={{ display: "block", marginTop: 14, color: "#245c3a", fontWeight: 800 }}>Envoyer un e-mail</a>
          </div>
        </div>
      </section>
    </main>
  );
}
