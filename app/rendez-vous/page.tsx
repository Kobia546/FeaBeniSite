import {createClient} from "@/lib/supabase/server";
import RendezVousForm from "./RendezVousForm";
export const metadata={title:"Prendre rendez-vous | MC2G",description:"Choisissez une date disponible pour demander un rendez-vous avec le Prophète à la MC2G."};
export const dynamic="force-dynamic";
export default async function RendezVousPage(){
 const supabase=await createClient();
 const {data,error}=await supabase.rpc("mc2g_public_prophet_appointment_days");
 const days=!error&&Array.isArray(data)?data:[];
 return <main className="mc-appointment-page"><RendezVousForm initialDays={days}/></main>;
}
