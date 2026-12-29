export const metadata = { title: "Formations | MC2G" };
const links=[["École biblique","/formation-biblique/ecole-biblique"],["Formation des disciples","/formation-biblique/formation-des-disciples"],["Séminaires et conférences","/seminaires"]];
export default function FormationsPage() {
 return <main className="mc-nav-feature-page"><p className="mc-nav-feature-eyebrow">FORMATION BIBLIQUE · MC2G</p><h1>Formation biblique</h1><p>Découvrez les rubriques de formation et les séminaires proposés au sein de la communauté MC2G.</p><div className="mc-nav-feature-actions">{links.map(([label,href])=><a key={href} href={href}>{label} →</a>)}</div></main>;
}