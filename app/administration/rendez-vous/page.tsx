import {redirect} from "next/navigation";
import AdminNavigation from "@/components/AdminNavigation";
import {getMc2gAdminContext} from "@/lib/mc2g-admin-permissions";
import RendezVousManager from "./RendezVousManager";
export const metadata={title:"Gestion des rendez-vous | MC2G"};
export const dynamic="force-dynamic";
export default async function AdminRendezVousPage(){
 const {supabase,profile,permissions}=await getMc2gAdminContext("appointments","manage");
 const [{data:requests,error:requestsError},{data:days,error:daysError}]=await Promise.all([
  supabase.from("church_pastoral_requests").select("id,full_name,phone,email,request_type,appointment_date,appointment_time,message,appointment_status,internal_notes,created_at,status").eq("request_type","Rendez-vous avec le Prophète").order("created_at",{ascending:false}).limit(500),
  supabase.from("prophet_appointment_days").select("id,appointment_date,is_open,max_people,note").order("appointment_date",{ascending:true}).limit(365)
 ]);
 if(requestsError||daysError)throw new Error("Impossible de charger la gestion des rendez-vous. Vérifiez les droits Supabase.");
 return <><AdminNavigation role={profile?.role||"member"} current="/administration/rendez-vous" permissions={permissions}/><RendezVousManager initialRequests={requests||[]} initialDays={days||[]}/></>;
}
