import TvChannel, { TvNowHeading } from "@/app/tv/TvChannel";
import HomeVisualCarousel from "@/components/HomeVisualCarousel";
import { createClient } from "@/lib/supabase/server";
import { createClient as createPublicSupabaseClient } from "@supabase/supabase-js";

const replayCategories = ["Cultes", "Témoignages vivants", "Miracles", "Prophétie", "Programmes MC2G", "Enseignements", "Message du leader"] as const;
const replayCategoryAliases: Record<string, string> = {"Culte":"Cultes", "Témoignage":"Témoignages vivants", "Témoignages":"Témoignages vivants", "Miracle":"Miracles", "Programme MC2G":"Programmes MC2G", "Enseignement":"Enseignements", "Prédication":"Enseignements", "Message du Prophète":"Message du leader"};
const departments = [
  ["Pastorale", "✝", "blue"], ["Diaconat", "🤲", "green"], ["Intercession", "🙏", "violet"],
  ["Évangélisation", "📣", "orange"], ["Formation", "▤", "cyan"], ["Louange", "♫", "pink"],
  ["Jeunesse", "♟", "lime"], ["Couples & Familles", "♡", "purple"],
];

export const dynamic = "force-dynamic";

export default async function Home() {
  const supabase = await createClient();
  const [{ data: visuals }, { data: stream }, { data: liveBroadcast }] = await Promise.all([
    supabase.from("homepage_visuals").select("id,title,description,image_path,placement,alt_text,created_at,media_type").eq("is_active", true).order("sort_order", { ascending: true }).order("created_at", { ascending: false }).limit(30),
    supabase.from("church_live_stream").select("enabled,youtube_video_id,title,description").eq("id", true).maybeSingle(),
    supabase.from("church_broadcasts").select("id,title,description,youtube_video_id,scheduled_at,category,status").eq("published", true).in("status", ["live", "scheduled"]).not("youtube_video_id", "is", null).order("status", { ascending: true }).order("scheduled_at", { ascending: false }).limit(1).maybeSingle(),
  ]);
  const publicSupabase = createPublicSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL || "http://127.0.0.1:54321", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "mc2g-build-placeholder-key", { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
  const [{ data: tvPrograms, error: tvProgramsError }, { data: tvSchedule }, { data: tvLive }] = await Promise.all([
    publicSupabase.from("church_tv_programs").select("id,title,description,category,youtube_video_id,source_type,media_url,show_name,episode_title,episode_number,scheduled_at").eq("is_active", true).order("sort_order", { ascending: true }).order("created_at", { ascending: true }),
    publicSupabase.from("church_tv_schedule").select("id,program_id,day_of_week,start_time,end_time,is_active,church_tv_programs(id,title,youtube_video_id,source_type,media_url)").eq("is_active", true),
    publicSupabase.from("church_broadcasts").select("title,description,youtube_video_id").eq("published", true).eq("status", "live").not("youtube_video_id", "is", null).order("scheduled_at", { ascending: false }).limit(1).maybeSingle(),
  ]);
  if (tvProgramsError) console.error("MC2G TV public playlist error:", tvProgramsError.message);
  const publicVisuals = (visuals || []).map(item => ({...item,url:supabase.storage.from("homepage-visuals").getPublicUrl(item.image_path).data.publicUrl}));
  const heroSlides = publicVisuals.filter(item => item.placement === "hero").map(item=>({id:item.id,src:item.url,title:item.title,description:item.description,alt:item.alt_text,mediaType:item.media_type||"image"}));
  const leaderSlides = publicVisuals.filter(item => item.placement === "leader").map(item=>({id:item.id,src:item.url,title:item.title,description:item.description,alt:item.alt_text,mediaType:item.media_type||"image"}));
  const liveVideoId = liveBroadcast?.status === "live" ? liveBroadcast.youtube_video_id : (stream?.enabled && stream.youtube_video_id ? stream.youtube_video_id : liveBroadcast?.youtube_video_id || null);
  const groupedReplays = replayCategories.map(category => ({ category, videos: (tvPrograms || []).filter(item => (replayCategoryAliases[item.category || ""] || item.category || "Autres") === category) }));

  return <div className="mc-home">
    <section className="mc-hero mc-home-hero">
      {heroSlides.length>0&&<HomeVisualCarousel slides={heroSlides} mode="hero"/>}<div className="mc-hero-location-overlay"><a href="/nous-trouver" className="mc-hero-location-button">📍 Nous trouver</a></div>
      <div className="mc-hero-glow" /><div className="mc-hero-copy"><h1 className="mc-welcome-animated"><span className="mc-welcome-word">Bienvenue</span> à la<br /><span>MAISON CHARISMATIQUE</span><br />DE LA 2NDE GLOIRE</h1><p className="mc-hero-subtitle"><span>Adorons Dieu ensemble, où que vous soyez&nbsp; ✦ &nbsp;</span></p></div>
    </section>

    <section className="mc-main-grid mc-home-featured">
      <article className="mc-panel mc-live-panel"><div className="mc-panel-heading"><span><i className="mc-live-dot" /> <TvNowHeading programs={tvPrograms || []} slots={(tvSchedule || []) as any} live={tvLive}/></span></div><TvChannel programs={tvPrograms || []} slots={(tvSchedule || []) as any} live={tvLive}/><p className="mc-panel-note">La chaîne publique MC2G TV démarre automatiquement en mode muet. Activez le son depuis le lecteur.</p></article>
      <article className="mc-panel mc-events-panel mc-home-archives-panel">
        <div className="mc-panel-heading"><span>▣ &nbsp;Archives des émissions</span><a href="/tv">Toutes les archives →</a></div>
        <div className="mc-home-archives-groups">
          {groupedReplays.map(group => (
            <section className="mc-home-archive-group" key={group.category}>
              <div className="mc-home-archive-group-heading"><h3>{group.category}</h3><span>{group.videos.length} vidéo{group.videos.length > 1 ? "s" : ""}</span></div>
              {group.videos.length > 0 ? (
                <div className="mc-home-archives-list">
                  {group.videos.map(item => (
                    <a className="mc-home-archive-item" href="/tv" key={item.id}>
                      {item.youtube_video_id ? <img src={"https://img.youtube.com/vi/" + item.youtube_video_id + "/mqdefault.jpg"} alt="" loading="lazy"/> : <span className="mc-home-archive-placeholder" aria-hidden="true">▶</span>}
                      <span className="mc-home-archive-copy">
                        <strong>{item.episode_title || item.title}</strong>
                        <small>{item.show_name || item.category || "Émission MC2G TV"}{item.episode_number ? " · Épisode " + item.episode_number : ""}{item.scheduled_at ? " · " + new Intl.DateTimeFormat("fr-FR",{dateStyle:"medium",timeZone:"Africa/Abidjan"}).format(new Date(item.scheduled_at)) : ""}</small>
                        {item.description && <span>{item.description}</span>}
                      </span>
                    </a>
                  ))}
                </div>
              ) : <p className="mc-home-archive-empty">Aucune vidéo publiée dans cette rubrique pour le moment.</p>}
            </section>
          ))}
        </div>
      </article>

      <aside className="mc-panel mc-leader-panel">
        <div className="mc-panel-heading mc-leader-heading"><div className="mc-leader-actions"><a className="mc-biography-button" href="/biographie">Biographie</a><a className="mc-biography-button mc-appointment-home-button" href="/rendez-vous">Prendre rendez-vous</a></div></div>
        <div className="mc-leader-portrait">{leaderSlides.length>0?<HomeVisualCarousel slides={leaderSlides} mode="leader"/>:<img src="/images/fea-benidedieu.jpeg.jpeg" alt="Portrait du leader spirituel de la MC2G" />}</div>
        
      </aside>

    </section>
  </div>;
}
