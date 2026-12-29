"use client";

import { useMemo, useState } from "react";
import TvPlayer from "./TvPlayer";

type Program = {
  id: string;
  title: string;
  description: string | null;
  youtube_video_id: string | null;
  category: string | null;
  source_type?: string;
  media_url?: string | null;
  show_name?: string | null;
  episode_title?: string | null;
  episode_number?: number | null;
  scheduled_at?: string | null;
};

const selectStyle: React.CSSProperties = {
  width: "100%", padding: 12, border: "1px solid #d8e0ec",
  borderRadius: 9, color: "#172b4d", background: "#fff", font: "inherit",
};

const canonicalShow = (name: string) => {
  const value = name.trim().toLocaleLowerCase("fr");
  if (value === "café du soir" || value === "temps de prière") return "Temps de prière";
  if (value === "guérison" || value === "miracle" || value === "miracles") return "Miracle";
  return name;
};

export default function TvArchives({ programs, initialShow = "" }: { programs: Program[]; initialShow?: string }) {
  const shows = useMemo(() => [...new Set(programs.map(p => canonicalShow(p.show_name || p.category || "Émission spéciale")))].sort((a,b) => a.localeCompare(b, "fr")), [programs]);
  const categories = useMemo(() => [...new Set(programs.map(p => p.category || "Autres"))].sort((a,b) => a.localeCompare(b, "fr")), [programs]);
  const [show, setShow] = useState(initialShow ? canonicalShow(initialShow) : "Toutes les émissions");
  const [category, setCategory] = useState("Toutes les rubriques");
  const filtered = useMemo(() => programs.filter(p =>
    (show === "Toutes les émissions" || canonicalShow(p.show_name || p.category || "Émission spéciale") === show) &&
    (category === "Toutes les rubriques" || (p.category || "Autres") === category)
  ), [programs, show, category]);
  const [selectedId, setSelectedId] = useState("");
  const selected = filtered.find(p => p.id === selectedId) || filtered[0];

  return (
    <section style={{ marginTop: 30 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: 12, flexWrap: "wrap" }}>
        <div><p style={{ color: "#a47a12", fontSize: 11, fontWeight: 900, letterSpacing: 1, margin: 0 }}>À LA DEMANDE</p><h2 style={{ fontSize: 25, fontWeight: 950, color: "#10234e", margin: "5px 0" }}>Archives des émissions</h2><p style={{ color: "#687791", fontSize: 13, margin: 0 }}>Choisissez librement une rubrique, une émission ou un épisode à revoir.</p></div>
        <span style={{ color: "#687791", fontSize: 12 }}>{filtered.length} vidéo{filtered.length > 1 ? "s" : ""}</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))", gap: 10, marginTop: 16 }}>
        <label style={{ display: "grid", gap: 6, fontSize: 12, fontWeight: 800, color: "#10234e" }}>Rubrique
          <select value={category} onChange={e => { setCategory(e.target.value); setSelectedId(""); }} style={selectStyle}>
            <option>Toutes les rubriques</option>{categories.map(c => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label style={{ display: "grid", gap: 6, fontSize: 12, fontWeight: 800, color: "#10234e" }}>Émission
          <select value={show} onChange={e => { setShow(e.target.value); setSelectedId(""); }} style={selectStyle}>
            <option>Toutes les émissions</option>{shows.map(s => <option key={s}>{s}</option>)}
          </select>
        </label>
      </div>
      {selected ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,320px),1fr))", gap: 18, marginTop: 18, alignItems: "start" }}>
          <div style={{ minWidth: 0 }}>
            <TvPlayer key={selected.id} programs={filtered} initialProgramId={selected.id} />
            <h3 style={{ color: "#10234e", fontSize: 17, fontWeight: 900, margin: "10px 0 4px" }}>{selected.episode_title || selected.title}</h3>
            <p style={{ color: "#687791", fontSize: 12, margin: 0 }}>{selected.show_name || selected.category} {selected.episode_number ? "· Épisode " + selected.episode_number : ""}</p>
            {selected.description && <p style={{ color: "#687791", fontSize: 13 }}>{selected.description}</p>}
          </div>
          <div style={{ display: "grid", gap: 8, maxHeight: 430, overflowY: "auto" }}>
            <strong style={{ color: "#10234e" }}>Épisodes disponibles</strong>
            {filtered.map(p => <button key={p.id} type="button" onClick={() => setSelectedId(p.id)} style={{ textAlign: "left", padding: 12, borderRadius: 10, border: p.id === selected.id ? "2px solid #d2a62f" : "1px solid #e1e7f0", background: p.id === selected.id ? "#fff9e9" : "#fff", cursor: "pointer" }}>
              <span style={{ display: "block", color: "#a47a12", fontSize: 10, fontWeight: 900 }}>{p.show_name || p.category || "Émission spéciale"}{p.episode_number ? " · ÉPISODE " + p.episode_number : ""}</span>
              <strong style={{ display: "block", color: "#10234e", fontSize: 13, marginTop: 4 }}>{p.episode_title || p.title}</strong>
            </button>)}
          </div>
        </div>
      ) : <p style={{ padding: 18, background: "#f4f6fa", borderRadius: 12, color: "#687791", marginTop: 16 }}>Aucune archive ne correspond à cette sélection. Les émissions publiées par l’administration apparaîtront ici.</p>}
    </section>
  );
}
