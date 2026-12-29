import { createClient } from "@/lib/supabase/server";
import TvChannel from "./TvChannel";
import TvArchives from "./TvArchives";
export const metadata={title:"MC2G TV | Télévision en direct et archives"};
export const dynamic="force-dynamic";
export default async function Mc2gTvPage({ searchParams }: { searchParams: Promise<{ show?: string }> }){
 const params = await searchParams;
 const supabase=await createClient();
 const [{data:programs},{data:slots},{data:live}]=await Promise.all([
  supabase.from("church_tv_programs").select("id,title,description,youtube_video_id,category,source_type,media_url,show_name,episode_title,episode_number,scheduled_at").eq("is_active",true).order("scheduled_at",{ascending:true,nullsFirst:false}).order("sort_order",{ascending:true}).order("created_at",{ascending:true}),
  supabase.from("church_tv_schedule").select("id,program_id,day_of_week,start_time,end_time,is_active,church_tv_programs(id,title,youtube_video_id,source_type,media_url)").eq("is_active",true),
  supabase.from("church_broadcasts").select("title,description,youtube_video_id").eq("published",true).eq("status","live").not("youtube_video_id","is",null).order("scheduled_at",{ascending:false}).limit(1).maybeSingle()
 ]);
 const queue=programs||[];
 return <main style={{maxWidth:1180,margin:"0 auto",padding:"34px 18px 60px"}}>
  <div style={{background:"linear-gradient(120deg,#061943,#123d83)",color:"#fff",padding:"clamp(22px,4vw,38px)",borderRadius:20}}>
   <p style={{color:"#ffd44d",fontWeight:900,letterSpacing:2,fontSize:11,margin:0}}>TÉLÉVISION OFFICIELLE</p><h1 style={{fontSize:"clamp(30px,5vw,44px)",fontWeight:950,margin:"8px 0"}}>MC2G TV</h1><p style={{color:"#dce7fb",margin:0}}>Adorons Dieu ensemble, où que vous soyez.</p>
  </div>
  <section style={{marginTop:20,background:"#07152f",padding:12,borderRadius:18,boxShadow:"0 10px 35px #071b4930"}}>
   <TvChannel programs={queue} slots={(slots||[]) as any} live={live}/>
  </section>
  <TvArchives programs={queue} initialShow={params.show || ""}/>
  <p style={{marginTop:24}}><a href="https://www.youtube.com/@charismatictvofficiel9636" target="_blank" rel="noreferrer" style={{color:"#145ab5",fontWeight:800}}>Retrouver toutes les vidéos sur CHARISMATIC TV OFFICIEL ↗</a></p>
 </main>;
}
