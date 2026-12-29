import {getMc2gAdminContext} from "@/lib/mc2g-admin-permissions";
import AdminNavigation from "@/components/AdminNavigation";
import EventInvitationsManager from "./EventInvitationsManager";
export const dynamic="force-dynamic";
export const metadata={title:"Invitations WhatsApp | MC2G"};
export default async function InvitationsAdminPage(){
 const {supabase,profile,permissions}=await getMc2gAdminContext("event_invitations","manage");
 const [{data:events},{data:people},{data:invitations,error}]=await Promise.all([
  supabase.from("church_events").select("id,title,starts_at,location,published").order("starts_at",{ascending:true}),
  supabase.from("general_census").select("id,full_name,category,phone,residence,department").order("full_name",{ascending:true}).limit(2000),
  supabase.from("event_invitations").select("id,event_id,census_id,token,invited_name,phone,status,created_at").order("created_at",{ascending:false}).limit(2000)
 ]);
 return <main style={{minHeight:"80vh",background:"#f4f7f4",padding:"24px 14px 60px"}}><div style={{maxWidth:1180,margin:"auto"}}><AdminNavigation role={profile?.role||"member"} current="/administration/invitations" permissions={permissions}/><EventInvitationsManager events={events||[]} people={people||[]} initialInvitations={invitations||[]} loadError={error?.message||""}/></div></main>;
}
