import { createClient } from "@/lib/supabase/server";
import PrayerRoomExperience from "@/components/PrayerRoomExperience";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Chambre de prière virtuelle | MC2G",
  description: "Un espace de prière, de lecture biblique et de méditation accessible à toute heure.",
};

export default async function PrayerRoomPage() {
  const supabase = await createClient();
  const [{ data: audios }, { data: readings }, { data: meditations }, { data: programs }] = await Promise.all([
    supabase.from("prayer_room_audios").select("id,title,description,category,audio_url,duration_seconds,created_at").eq("is_published", true).order("sort_order").order("created_at", { ascending: false }),
    supabase.from("prayer_room_readings").select("id,title,reference,content,reflection,prayer,reading_date").eq("is_published", true).order("reading_date", { ascending: false }).limit(20),
    supabase.from("prayer_room_meditations").select("id,title,summary,content,scripture_reference,created_at").eq("is_published", true).order("created_at", { ascending: false }).limit(20),
    supabase.from("prayer_room_programs").select("id,title,description,theme,starts_at,ends_at,meeting_url").eq("is_published", true).order("starts_at", { ascending: true }).limit(20),
  ]);
  return <PrayerRoomExperience audios={audios || []} readings={readings || []} meditations={meditations || []} programs={programs || []} />;
}
