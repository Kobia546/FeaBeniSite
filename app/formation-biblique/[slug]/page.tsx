import { notFound } from "next/navigation";
import MinistryInfoPage from "@/components/MinistryInfoPage";

const pages: Record<string, {title:string;description:string;details:string[];actionLabel:string;actionHref:string}> = {
  "ecole-biblique": {
    title:"École biblique",
    description:"Un espace dédié à l’apprentissage et à l’approfondissement des Écritures au sein de la communauté MC2G.",
    details:["Les contenus, niveaux et modalités seront publiés dans cette rubrique.","Les annonces de cours et de sessions seront ajoutées dès leur validation.","Vous pouvez contacter l’équipe pour manifester votre intérêt."],
    actionLabel:"Contacter l’équipe",actionHref:"/contact"
  },
  "formation-des-disciples": {
    title:"Formation des disciples",
    description:"Une rubrique consacrée à l’accompagnement et à la formation des personnes qui souhaitent approfondir leur marche chrétienne.",
    details:["Les parcours et supports pédagogiques seront présentés ici.","Les prochaines sessions seront annoncées sur la plateforme.","Vous pouvez manifester votre intérêt auprès de l’équipe MC2G."],
    actionLabel:"Manifester mon intérêt",actionHref:"/contact"
  }
};
export const generateMetadata = async ({params}:{params:Promise<{slug:string}>}) => {
 const {slug}=await params; return {title:(pages[slug]?.title||"Formation biblique")+" | MC2G"};
};
export default async function FormationBibliquePage({params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params; const page=pages[slug]; if(!page) notFound();
 return <MinistryInfoPage eyebrow="FORMATION BIBLIQUE · MC2G" {...page}/>;
}
