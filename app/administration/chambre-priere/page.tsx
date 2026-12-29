import AdminNavigation from "@/components/AdminNavigation";
import PrayerRoomManager from "./PrayerRoomManager";
import { getMc2gAdminContext } from "@/lib/mc2g-admin-permissions";
export const dynamic="force-dynamic";
export const metadata={title:"Autel de prière | Administration MC2G"};
export default async function AdminPrayerRoomPage(){
 const {supabase,profile,permissions}=await getMc2gAdminContext("prayer_room");
 const [{data:audios},{data:readings},{data:meditations},{data:programs}]=await Promise.all([
  supabase.from("prayer_room_audios").select("*").order("sort_order").order("created_at",{ascending:false}),
  supabase.from("prayer_room_readings").select("*").order("reading_date",{ascending:false}),
  supabase.from("prayer_room_meditations").select("*").order("created_at",{ascending:false}),
  supabase.from("prayer_room_programs").select("*").order("starts_at",{ascending:true}),
 ]);
 return <><AdminNavigation role={profile?.role||"member"} current="/administration/chambre-priere" permissions={permissions}/><PrayerRoomManager audios={audios||[]} readings={readings||[]} meditations={meditations||[]} programs={programs||[]}/></>;
}
