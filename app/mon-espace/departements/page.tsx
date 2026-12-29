import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import MyDepartments from "./MyDepartments";

export const metadata = { title: "Mes départements | MC2G" };
export const dynamic = "force-dynamic";

export default async function MyDepartmentsPage() {
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)redirect("/connexion");
 const {data:assignments,error}=await supabase.from("church_department_assignments")
  .select("id,function,status,started_at,department_id,department:church_departments(id,name)")
  .eq("user_id",user.id).order("created_at",{ascending:false});
 if(error)throw new Error("Impossible de charger vos affectations départementales.");
 const ids=(assignments||[]).filter(a=>a.status==="active").map(a=>a.department_id);
 const [{data:activities,error:activitiesError},{data:reports,error:reportsError}]=await Promise.all([
  ids.length?supabase.from("church_department_activities").select("id,department_id,title,description,starts_at,location,status").in("department_id",ids).in("status",["approved","published","completed"]).order("starts_at",{ascending:true}):Promise.resolve({data:[],error:null}),
  ids.length?supabase.from("church_department_reports").select("id,activity_id,summary,status,participant_count").in("activity_id",(await supabase.from("church_department_activities").select("id").in("department_id",ids)).data?.map(x=>x.id)||[]):Promise.resolve({data:[],error:null})
 ]);
 if(activitiesError||reportsError)throw new Error("Impossible de charger les activités ou comptes rendus.");
 const normalized=(assignments||[]).map((a:any)=>({...a,department:Array.isArray(a.department)?a.department[0]||null:a.department}));
 return <MyDepartments assignments={normalized} activities={activities||[]} reports={reports||[]}/>;
}
