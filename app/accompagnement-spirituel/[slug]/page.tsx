import { notFound } from "next/navigation";
import MinistryInfoPage from "@/components/MinistryInfoPage";

const pages: Record<string, {title:string;description:string;details:string[];actionLabel:string;actionHref:string}> = {
  "entretien-pastoral": {
    title:"Entretien pastoral",
    description:"Un espace pour solliciter un échange pastoral et être orienté dans votre démarche spirituelle.",
    details:["Présentez votre besoin à l’équipe pastorale.","Pour demander un créneau, utilisez le service de prise de rendez-vous.","Les demandes sont traitées avec écoute et discrétion."],
    actionLabel:"Demander un rendez-vous",actionHref:"/rendez-vous"
  },
  "ecoute-spirituelle": {
    title:"Écoute spirituelle",
    description:"La MC2G met à votre disposition un espace pour exprimer votre besoin et être orienté vers le bon accompagnement.",
    details:["Vous pouvez partager votre situation avec respect et simplicité.","Pour confier un sujet à la prière, utilisez le formulaire de prière en ligne.","Pour un échange programmé, demandez un rendez-vous."],
    actionLabel:"Déposer un sujet de prière",actionHref:"/priere"
  },
  "nouveaux-convertis": {
    title:"Nouveaux convertis",
    description:"Bienvenue dans votre parcours de foi. Cette rubrique rassemble les premiers repères pour avancer dans votre nouvelle vie chrétienne.",
    details:["Découvrez les enseignements et les parcours de formation disponibles.","Restez en contact avec la communauté MC2G.","L’équipe pourra vous orienter vers les prochaines étapes d’accompagnement."],
    actionLabel:"Découvrir les formations",actionHref:"/formations"
  }
};
export const generateMetadata = async ({params}:{params:Promise<{slug:string}>}) => {
 const {slug}=await params; return {title:(pages[slug]?.title||"Accompagnement spirituel")+" | MC2G"};
};
export default async function AccompagnementPage({params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params; const page=pages[slug]; if(!page) notFound();
 return <MinistryInfoPage eyebrow="ACCOMPAGNEMENT SPIRITUEL · MC2G" {...page}/>;
}
