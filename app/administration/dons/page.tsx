import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import AdminNavigation from "@/components/AdminNavigation";
import DonationsManager from "./DonationsManager";
import { getMc2gAdminContext } from "@/lib/mc2g-admin-permissions";
export const metadata={title:"Suivi des dons | MC2G"};
export const dynamic="force-dynamic";
export default async function DonationsAdminPage(){
 const { supabase, user, profile, isAdmin, canManage, permissions } = await getMc2gAdminContext("donations");
 const {data,error}=await supabase.from("church_donations").select("id,donor_name,amount,currency,payment_method,payment_reference,donation_date,purpose,status,created_at").order("created_at",{ascending:false}).limit(500);
 if(error)throw new Error("Impossible de charger les dons. Vérifiez la migration church_donations.");
 return <><AdminNavigation role={profile.role} current="/administration/dons" permissions={permissions}/><DonationsManager initialDonations={(data||[]) as any}/></>;
}
