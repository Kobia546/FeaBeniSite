import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminNavigation from "@/components/AdminNavigation";
import DepartmentFollowupManager from "../FollowupManager";

import { getMc2gAdminContext } from "@/lib/mc2g-admin-permissions";
export const metadata = { title: "Présences et rapports | MC2G" };
export const dynamic = "force-dynamic";

export default async function DepartmentFollowupPage() {
  const { supabase, profile, isAdmin, canManage, permissions } = await getMc2gAdminContext("departments");

  const [{ data: activities, error: activitiesError }, { data: members, error: membersError }, { data: attendance, error: attendanceError }, { data: reports, error: reportsError }] = await Promise.all([
    supabase.from("church_department_activities").select("id,department_id,title,starts_at,status").order("starts_at", { ascending: false }),
    supabase.from("profiles").select("id,full_name,phone").order("full_name", { ascending: true }),
    supabase.from("church_department_attendance").select("id,activity_id,user_id,status,note"),
    supabase.from("church_department_reports").select("id,activity_id,summary,outcomes,follow_ups,participant_count,needs,status"),
  ]);
  if (activitiesError || membersError || attendanceError || reportsError) throw new Error("Impossible de charger les présences et rapports. Vérifiez la migration church_department_attendance_reports.sql.");
  return <><AdminNavigation role="admin" current="/administration/departements" /><DepartmentFollowupManager activities={activities || []} members={members || []} initialAttendance={attendance || []} initialReports={reports || []} /></>;
}
