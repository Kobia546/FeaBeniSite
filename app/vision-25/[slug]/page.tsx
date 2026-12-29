import { notFound } from "next/navigation";
import MinistryInfoPage from "@/components/MinistryInfoPage";

const pages: Record<string, {title:string;description:string;details:string[];actionLabel:string;actionHref:string}> = {
  "je-m-engage": {
    title:"Je m’engage",
    description:"Cette rubrique permet de manifester votre intérêt à prendre part à la Vision 25 de la MC2G.",
    details:["Découvrez les orientations de la Vision 25 avant de vous engager.","Les modalités de participation seront précisées par l’équipe responsable.","Pour toute demande, utilisez le formulaire de contact."],
    actionLabel:"Découvrir les orientations",actionHref:"/vision-25/orientations"
  },
  "orientations": {
    title:"Orientations de la Vision 25",
    description:"Retrouvez ici les orientations et les axes de travail liés à la Vision 25 de la MC2G.",
    details:["Les orientations officielles seront publiées dans cet espace.","Les mises à jour seront communiquées au fur et à mesure de leur validation.","Vous pouvez contacter l’équipe pour toute question."],
    actionLabel:"Voir la présentation Vision 25",actionHref:"/vision-25"
  },
  "projet": {
    title:"Projets de la Vision 25",
    description:"Cet espace est destiné à présenter les projets associés à la Vision 25 de la MC2G.",
    details:["Les fiches projets seront ajoutées après validation.","Les informations de participation et de suivi seront communiquées avec chaque projet.","Pour toute demande, contactez l’équipe MC2G."],
    actionLabel:"Contacter l’équipe",actionHref:"/contact"
  }
};
export const generateMetadata = async ({params}:{params:Promise<{slug:string}>}) => {
 const {slug}=await params; return {title:(pages[slug]?.title||"Vision 25")+" | MC2G"};
};
export default async function Vision25DetailPage({params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params; const page=pages[slug]; if(!page) notFound();
 return <MinistryInfoPage eyebrow="VISION 25 · MC2G" {...page}/>;
}
