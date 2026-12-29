"use client";

import { useEffect, useMemo, useState } from "react";
import TvPlayer from "./TvPlayer";

type Program = {
  id: string; title: string; youtube_video_id: string | null;
  source_type?: string; media_url?: string | null; scheduled_at?: string | null;
  show_name?: string | null; episode_title?: string | null;
};
type Slot = {
  id: string; program_id: string; day_of_week: number;
  start_time: string; end_time: string; is_active: boolean;
  church_tv_programs?: Program | Program[] | null;
};

function abidjanClock(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Abidjan", weekday: "short", hour: "2-digit",
    minute: "2-digit", hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => parts.find(p => p.type === type)?.value || "";
  const days: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return { day: days[get("weekday")] ?? 0, minute: Number(get("hour")) * 60 + Number(get("minute")) };
}
function minutes(value: string) {
  const [h, m] = value.slice(0, 5).split(":").map(Number);
  return h * 60 + m;
}
function slotProgram(slot: Slot): Program | undefined {
  const value = slot.church_tv_programs;
  return Array.isArray(value) ? value[0] : value || undefined;
}

function currentScheduledProgram(programs: Program[], slots: Slot[], now: Date): Program | undefined {
  const clock = abidjanClock(now);
  const today = slots.filter(s => s.is_active && s.day_of_week === clock.day).sort((a,b) => minutes(a.start_time)-minutes(b.start_time));
  const currentSlot = today.find(s => clock.minute >= minutes(s.start_time) && clock.minute < minutes(s.end_time));
  const datedPrograms = programs.filter(p => p.scheduled_at).slice().sort((a,b) => new Date(a.scheduled_at!).getTime() - new Date(b.scheduled_at!).getTime());
  if (datedPrograms.length) return datedPrograms.filter(p => new Date(p.scheduled_at!).getTime() <= now.getTime()).at(-1);
  return currentSlot ? slotProgram(currentSlot) : undefined;
}

export function TvNowHeading({ programs, slots, live }: {
  programs: Program[]; slots: Slot[]; live?: { title?: string | null; youtube_video_id?: string | null } | null;
}) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(timer);
  }, []);
  const current = currentScheduledProgram(programs, slots, now);
  const showName = live?.youtube_video_id
    ? (live.title || "Culte en direct")
    : current ? (current.show_name || current.episode_title || current.title) : "MC2G TV";
  return <>VOUS SUIVEZ {showName.toLocaleUpperCase("fr-FR")}</>;
}

export default function TvChannel({ programs, slots, live }: {
  programs: Program[]; slots: Slot[]; live?: { title?: string | null; description?: string | null; youtube_video_id?: string | null } | null;
}) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(timer);
  }, []);
  const clock = abidjanClock(now);
  const today = useMemo(() => slots.filter(s => s.is_active && s.day_of_week === clock.day).sort((a,b) => minutes(a.start_time)-minutes(b.start_time)), [slots, clock.day]);
  const currentSlot = today.find(s => clock.minute >= minutes(s.start_time) && clock.minute < minutes(s.end_time));
  const upcoming = useMemo(() => {
    const candidates = slots.filter(s => s.is_active).map(s => {
      const delta = (s.day_of_week - clock.day + 7) % 7;
      const start = minutes(s.start_time);
      const isLaterToday = delta === 0 && start > clock.minute;
      return { slot: s, daysAway: delta === 0 && !isLaterToday ? 7 : delta, start };
    }).sort((a,b) => a.daysAway-b.daysAway || a.start-b.start);
    return candidates[0]?.slot;
  }, [slots, clock.day, clock.minute]);
  const datedPrograms = useMemo(() => programs.filter(p => p.scheduled_at).slice().sort((a,b) => new Date(a.scheduled_at!).getTime() - new Date(b.scheduled_at!).getTime()), [programs]);
  const nowMs = now.getTime();
  const currentDated = datedPrograms.filter(p => new Date(p.scheduled_at!).getTime() <= nowMs).at(-1);
  const nextDated = datedPrograms.find(p => new Date(p.scheduled_at!).getTime() > nowMs);
  const useDatedCalendar = datedPrograms.length > 0;
  const scheduledProgram = useDatedCalendar ? currentDated : (currentSlot ? slotProgram(currentSlot) : undefined);
  const playerProgram = scheduledProgram ? [scheduledProgram] : [];
  const clockLabel = new Intl.DateTimeFormat("fr-FR", { timeZone: "Africa/Abidjan", weekday: "long", hour: "2-digit", minute: "2-digit" }).format(now);

  if (live?.youtube_video_id) return <section>
    <div style={{display:"flex",justifyContent:"space-between",gap:10,alignItems:"center",color:"#fff",marginBottom:12}}>
      <strong>{live.title || "Direct MC2G"}</strong><span style={{background:"#c62838",padding:"5px 10px",borderRadius:20,fontSize:11,fontWeight:900}}>● EN DIRECT</span>
    </div>
    <div style={{aspectRatio:"16 / 9"}}><iframe src={"https://www.youtube-nocookie.com/embed/"+live.youtube_video_id+"?autoplay=1&mute=1&playsinline=1"} title={live.title || "Direct MC2G"} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen style={{width:"100%",height:"100%",border:0}}/></div>
    <p style={{color:"#d1d9e8",fontSize:12}}>{live.description || "Retransmission en direct de la MC2G."}</p>
  </section>;

  return <section>
    <div style={{display:"flex",justifyContent:"flex-end",gap:10,flexWrap:"wrap",color:"#fff",fontSize:12,marginBottom:10}}>
      <span>{clockLabel} · Abidjan</span>
    </div>
    {scheduledProgram ? <>
      <TvPlayer key={scheduledProgram!.id} programs={playerProgram} autoAdvance={false}/>
      <p style={{color:"#d1d9e8",fontSize:12,margin:"10px 2px 0"}}>{useDatedCalendar ? (nextDated ? "Prochaine diffusion : " + new Intl.DateTimeFormat("fr-FR",{timeZone:"Africa/Abidjan",dateStyle:"short",timeStyle:"short"}).format(new Date(nextDated.scheduled_at!)) : "En attente de la prochaine publication programmée.") : "Fin du créneau à " + currentSlot!.end_time.slice(0,5) + ". La chaîne passera automatiquement au programme suivant."}</p>
    </> : <div style={{aspectRatio:"16 / 9",display:"grid",placeItems:"center",background:"radial-gradient(ellipse,#285ca9,#061535)",borderRadius:10,color:"#fff",textAlign:"center",padding:24}}>
      <div><div style={{fontSize:48}}>▶</div><strong>MC2G TV</strong><p style={{fontSize:13,color:"#dce7fb"}}>Aucune émission n’est programmée à cette heure. Retrouvez-nous au prochain rendez-vous.</p></div>
    </div>}
    {useDatedCalendar && nextDated && <p style={{color:"#d1d9e8",fontSize:12,margin:"10px 2px 0"}}>À suivre : <strong>{nextDated.show_name || "MC2G"} · {nextDated.episode_title || nextDated.title}</strong> — {new Intl.DateTimeFormat("fr-FR",{timeZone:"Africa/Abidjan",dateStyle:"full",timeStyle:"short"}).format(new Date(nextDated.scheduled_at!))}</p>}
    {!useDatedCalendar && upcoming && <p style={{color:"#d1d9e8",fontSize:12,margin:"10px 2px 0"}}>Prochaine émission : <strong>{slotProgram(upcoming)?.title || "Programme MC2G"}</strong> · {["Dimanche","Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi"][upcoming.day_of_week]} à {upcoming.start_time.slice(0,5)}</p>}
    {!useDatedCalendar && !slots.length && programs.length > 0 && <p style={{color:"#d1d9e8",fontSize:12}}>La grille hebdomadaire n’est pas encore renseignée par l’administration.</p>}
  </section>;
}
