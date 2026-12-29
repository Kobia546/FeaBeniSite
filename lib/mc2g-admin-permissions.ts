import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const MC2G_MODULES = [
{key:"members",href:"/administration/membres",label:"Membres & cartes",icon:"♙"},
{key:"appointments",href:"/administration/rendez-vous",label:"Gestion des rendez-vous",icon:"▣"},
{key:"general_census",href:"/administration/recensement-general",label:"Recensement général MC2G",icon:"▦"},
{key:"youth_census",href:"/administration/recensement",label:"Recensement des jeunes",icon:"▦"},
{key:"baptisms",href:"/administration/baptemes",label:"Gestion des baptêmes",icon:"💧"},

{key:"donations",href:"/administration/dons",label:"Suivi des dons",icon:"♥"},
{key:"prayers",href:"/administration/prieres",label:"Demandes de prière",icon:"♡"},
{key:"prayer_room",href:"/administration/chambre-priere",label:"Autel de prière",icon:"🙏"},
{key:"testimonials",href:"/administration/temoignages",label:"Témoignages",icon:"💬"},
{key:"events",href:"/administration/evenements",label:"Événements",icon:"▦"},
{key:"event_invitations",href:"/administration/invitations",label:"Invitations WhatsApp",icon:"✉"},
{key:"news",href:"/administration/actualites",label:"Actualités & annonces",icon:"▤"},
{key:"visuals",href:"/administration/visuels",label:"Bannières & visuels",icon:"▧"},
{key:"seminars",href:"/administration/seminaires",label:"Séminaires en ligne",icon:"🎓"},
{key:"mc2g_tv",href:"/administration/television",label:"MC2G TV",icon:"📺"},
{key:"replays",href:"/administration/rediffusions",label:"Rediffusions",icon:"▶"},
] as const;

export async function getMc2gAdminContext(moduleKey?: string, action:"view"|"manage"="view") {
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/connexion");
 const {data:profile}=await supabase.from("profiles").select("role,full_name").eq("id",user.id).maybeSingle();
 if(profile?.role==="admin") return {supabase,user,profile,isAdmin:true,canManage:true,permissions:[],allowedModules:MC2G_MODULES.map(m=>m.key)};
 const {data:permissions,error}=await supabase.from("mc2g_module_permissions").select("module_key,can_view,can_manage").eq("user_id",user.id);
 if(error) redirect("/mon-espace");
 const grants=permissions||[];
 const allowedModules=grants.filter(p=>p.can_view||p.can_manage).map(p=>p.module_key);
 if(!allowedModules.length&&!moduleKey) redirect("/mon-espace");
 if(moduleKey){
  const grant=grants.find(p=>p.module_key===moduleKey);
  if(!grant||(!grant.can_view&&!grant.can_manage)||(action==="manage"&&!grant.can_manage)) redirect("/administration");
  return {supabase,user,profile:profile||{role:"member",full_name:null},isAdmin:false,canManage:!!grant.can_manage,permissions:grants,allowedModules};
 }
 return {supabase,user,profile:profile||{role:"member",full_name:null},isAdmin:false,canManage:false,permissions:grants,allowedModules};
}
