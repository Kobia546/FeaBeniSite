import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import DepartmentLeaderDashboard from "./DepartmentLeaderDashboard";

export const metadata={title:"Pilotage de mon département | MC2G"};
export const dynamic="force-dynamic";

export default async function DepartmentLeaderPage(){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)redirect("/connexion");
 const {data:assignments,error}=await supabase.from("church_department_assignments")
  .select("id,function,status,department_id,department:church_departments(id,name,description)")
  .eq("user_id",user.id).eq("status","active").in("function",["leader","deputy"]);
 if(error)throw new Error("Impossible de charger vos responsabilités départementales.");
 const ids=(assignments||[]).map(a=>a.department_id);
 if(!ids.length)return <main style={{maxWidth:900,margin:"50px auto",padding:20}}><h1>Espace responsable de département</h1><p>Aucune affectation active de responsable ou d'adjoint n'est associée à votre compte.</p><a href="/mon-espace/departements">Consulter mes départements →</a></main>;
 const [{data:activities},{data:memberships},{data:reports}]=await Promise.all([
  supabase.from("church_department_activities").select("id,department_id,title,description,starts_at,location,status").in("department_id",ids).order("starts_at",{ascending:true}),
  supabase.from("church_department_assignments").select("id,department_id,user_id,function,status,started_at").in("department_id",ids).in("status",["active","suspended","pending"]),
  supabase.from("church_department_reports").select("id,activity_id,summary,status,participant_count").order("created_at",{ascending:false})
 ]);
 const memberIds=[...new Set((memberships||[]).map(x=>x.user_id))];
 const {data:profiles}=memberIds.length?await supabase.from("profiles").select("id,full_name,phone").in("id",memberIds):{data:[]};
 const profileMap=new Map((profiles||[]).map(p=>[p.id,p]));
 const activityIds=(activities||[]).map(a=>a.id);
 const relevantReports=(reports||[]).filter(r=>activityIds.includes(r.activity_id));
 const normalized=(assignments||[]).map((a:any)=>({...a,department:Array.isArray(a.department)?a.department[0]||null:a.department}));
 return <DepartmentLeaderDashboard assignments={normalized} activities={activities||[]} members={(memberships||[]).map(m=>({...m,profile:profileMap.get(m.user_id)||null}))} reports={relevantReports}/>;
}
