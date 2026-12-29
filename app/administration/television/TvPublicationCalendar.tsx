"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Program = {
  id: string;
  title: string;
  show_name: string | null;
  episode_title: string | null;
  episode_number: number | null;
  scheduled_at: string | null;
  description: string | null;
  source_type: string | null;
  youtube_video_id: string | null;
  is_active: boolean;
};

const shows = [
  "Atmosphère de louange",
  "Événement MC2G",
  "Culte",
  "Enseignement",
  "Miracle",
  "Prophétie",
  "Annonce et actualités MC2G",
  "Témoignage vivant",
  "Message du leader",
  "Miracles",
  "Temps de prière",
  "Programme MC2G",
];

const fmt = (value: string) =>
  new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Africa/Abidjan",
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));

export default function TvPublicationCalendar({ programs }: { programs: Program[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState("Toutes les émissions");
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  const grouped = useMemo(
    () =>
      shows
        .filter((show) => filter === "Toutes les émissions" || filter === show)
        .map((show) => ({
          show,
          items: programs
            .filter((p) => (p.show_name === show || (show === "Temps de prière" && p.show_name === "Café du soir") || (show === "Miracle" && ["Guérison", "Miracles"].includes(p.show_name || ""))) && p.scheduled_at)
            .sort(
              (a, b) =>
                new Date(a.scheduled_at!).getTime() -
                new Date(b.scheduled_at!).getTime()
            ),
        })),
    [programs, filter]
  );

  async function toggle(id: string, active: boolean) {
    setBusy(id);
    setMessage("");
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setMessage("Session expirée. Reconnectez-vous.");
      setBusy("");
      return;
    }
    const { error } = await supabase
      .from("church_tv_programs")
      .update({ is_active: active, updated_at: new Date().toISOString() })
      .eq("id", id);
    setBusy("");
    if (error) {
      setMessage(error.message);
      return;
    }
    setMessage(active ? "Publication activée." : "Publication désactivée.");
    router.refresh();
  }

  async function remove(id: string) {
    if (!window.confirm("Supprimer définitivement cette publication et son entrée au calendrier ?")) return;
    setBusy(id);
    setMessage("");
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setMessage("Session expirée. Reconnectez-vous.");
      setBusy("");
      return;
    }
    const { error } = await supabase.from("church_tv_programs").delete().eq("id", id);
    setBusy("");
    if (error) {
      setMessage(error.message);
      return;
    }
    setMessage("Publication supprimée du calendrier.");
    router.refresh();
  }

  return (
    <section className="panel" style={{ padding: 20, marginTop: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <div>
          <p className="mc-eyebrow">AGENDA ÉDITORIAL · MC2G TV</p>
          <h2 style={{ fontSize: 23, fontWeight: 900, color: "#10234e", margin: "4px 0" }}>Calendrier des publications</h2>
          <p className="muted">Les épisodes sont classés par émission et par date de diffusion, en heure de Côte d’Ivoire.</p>
        </div>
        <label style={{ fontSize: 12, fontWeight: 800 }}>
          Filtrer par émission
          <select value={filter} onChange={(e) => setFilter(e.target.value)} style={{ display: "block", marginTop: 5, padding: 10, border: "1px solid #d8e0ec", borderRadius: 8, background: "#fff", minWidth: 210 }}>
            <option>Toutes les émissions</option>
            {shows.map((show) => <option key={show}>{show}</option>)}
          </select>
        </label>
      </div>

      {message && <p role="status" className="muted">{message}</p>}

      {grouped.map((group) => (
        <div key={group.show} style={{ marginTop: 20 }}>
          <h3 style={{ fontSize: 16, fontWeight: 900, color: "#0b3475", borderBottom: "1px solid #e5eaf2", paddingBottom: 8 }}>
            {group.show}
          </h3>

          {group.items.length > 0 ? (
            <div style={{ display: "grid", gap: 10, marginTop: 10 }}>
              {group.items.map((p) => (
                <article key={p.id} style={{ border: "1px solid #e1e7f0", borderRadius: 12, padding: 14, display: "grid", gridTemplateColumns: "minmax(0,1fr) auto", gap: 12, alignItems: "center" }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 11, fontWeight: 900, color: "#a47a12", textTransform: "uppercase" }}>
                      {fmt(p.scheduled_at!)}
                    </div>
                    <strong style={{ display: "block", color: "#10234e", marginTop: 4 }}>{p.episode_title || p.title}</strong>
                    <div style={{ fontSize: 12, color: "#64748b", marginTop: 3 }}>
                      Vidéo : {p.title} · Épisode n° {p.episode_number ?? "—"} · {p.source_type === "upload" ? "Fichier importé" : "YouTube"}
                    </div>
                    {p.description && <p style={{ fontSize: 12, color: "#64748b", margin: "5px 0 0" }}>{p.description}</p>}
                    <span style={{ fontSize: 10, fontWeight: 900, color: p.is_active ? "#16834a" : "#8b94a5" }}>
                      {p.is_active ? "PROGRAMMÉE" : "DÉSACTIVÉE"}
                    </span>
                  </div>
                  <div style={{ display: "grid", gap: 6 }}>
                    <button type="button" disabled={busy === p.id} onClick={() => toggle(p.id, !p.is_active)} style={{ padding: "8px 10px", border: 0, borderRadius: 7, background: p.is_active ? "#edf1f7" : "#e8f7ee", color: p.is_active ? "#475569" : "#176b3a", fontWeight: 800 }}>
                      {p.is_active ? "Désactiver" : "Activer"}
                    </button>
                    <button type="button" disabled={busy === p.id} onClick={() => remove(p.id)} style={{ padding: "8px 10px", border: 0, borderRadius: 7, background: "#fff0ef", color: "#a32920", fontWeight: 800 }}>
                      Supprimer
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="muted" style={{ fontSize: 13, margin: "10px 0 0", padding: "12px 14px", background: "#f7f9fc", borderRadius: 9 }}>
              Aucun épisode programmé pour cette émission. Ajoutez-en un avec le formulaire de programmation ci-dessus.
            </p>
          )}
        </div>
      ))}
    </section>
  );
}
