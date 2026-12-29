"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Department = {
  id: string;
  name: string;
  description: string;
  mission: string;
  icon: string;
  color: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
};

const blank = { name: "", description: "", mission: "", icon: "✦", color: "#2459b5", sort_order: 0, is_active: true };
const input: React.CSSProperties = { width: "100%", padding: "11px 12px", marginTop: 6, border: "1px solid #d8e0ec", borderRadius: 9, background: "#fff", color: "#172b4d" };

export default function DepartmentsManager({ initialItems }: { initialItems: Department[] }) {
  const [items, setItems] = useState(initialItems);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const supabase = createClient();

  function reset() { setEditing(null); setForm(blank); }
  function edit(item: Department) {
    setEditing(item.id);
    setForm({ name: item.name, description: item.description, mission: item.mission, icon: item.icon, color: item.color, sort_order: item.sort_order, is_active: item.is_active });
    setMessage("");
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage("");
    const payload = { ...form, name: form.name.trim(), description: form.description.trim(), mission: form.mission.trim(), updated_at: new Date().toISOString() };
    try {
      if (editing) {
        const { data, error } = await supabase.from("church_departments").update(payload).eq("id", editing).select().single();
        if (error) throw error;
        setItems(old => old.map(item => item.id === editing ? data as Department : item));
        setMessage("Département mis à jour.");
      } else {
        const { data, error } = await supabase.from("church_departments").insert(payload).select().single();
        if (error) throw error;
        setItems(old => [...old, data as Department].sort((a,b) => a.sort_order - b.sort_order));
        setMessage("Département créé.");
      }
      reset();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Enregistrement impossible.");
    } finally { setBusy(false); }
  }

  async function toggle(item: Department) {
    setBusy(true); setMessage("");
    const { data, error } = await supabase.from("church_departments").update({ is_active: !item.is_active, updated_at: new Date().toISOString() }).eq("id", item.id).select().single();
    if (error) setMessage(error.message);
    else { setItems(old => old.map(value => value.id === item.id ? data as Department : value)); setMessage(data.is_active ? "Département activé." : "Département désactivé."); }
    setBusy(false);
  }

  async function remove(item: Department) {
    if (!window.confirm("Supprimer définitivement le département « " + item.name + " » ? Cette action ne doit être utilisée que s'il n'a encore aucune activité ni affectation.")) return;
    setBusy(true); setMessage("");
    const { error } = await supabase.from("church_departments").delete().eq("id", item.id);
    if (error) setMessage(error.message);
    else { setItems(old => old.filter(value => value.id !== item.id)); if (editing === item.id) reset(); setMessage("Département supprimé."); }
    setBusy(false);
  }

  return (
    <div style={{ maxWidth: 1120, margin: "0 auto", padding: "28px 20px 60px" }}>
      <a href="/administration" style={{ color: "#174b91", fontWeight: 800 }}>← Tableau de bord</a>
      <a href="/administration/departements/equipes" style={{ display: "inline-flex", marginLeft: 16, color: "#174b91", fontWeight: 800 }}>Équipes →</a>
      <a href="/administration/departements/activites" style={{ display: "inline-flex", marginLeft: 16, color: "#174b91", fontWeight: 800 }}>Activités →</a>
      <a href="/administration/departements/suivi" style={{ display: "inline-flex", marginLeft: 16, color: "#174b91", fontWeight: 800 }}>Présences & rapports →</a>
      <a href="/administration/departements/equipes" style={{ display: "inline-flex", marginLeft: 16, color: "#174b91", fontWeight: 800 }}>Gérer les équipes et affectations →</a>
      <p className="mc-eyebrow" style={{ marginTop: 24 }}>ORGANISATION MC2G</p>
      <h1 style={{ fontSize: 32, fontWeight: 900, color: "#08245c", marginBottom: 6 }}>Gestion des départements</h1>
      <p className="muted">Créez les départements, définissez leurs missions et contrôlez leur visibilité sur le site.</p>

      <form className="panel" onSubmit={save} style={{ padding: 22, margin: "22px 0" }}>
        <h2 style={{ fontSize: 20, fontWeight: 900 }}>{editing ? "Modifier le département" : "Ajouter un département"}</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))", gap: 14 }}>
          <label>Nom du département<input required maxLength={100} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} style={input} /></label>
          <label>Icône (emoji ou symbole)<input maxLength={8} value={form.icon} onChange={e => setForm({ ...form, icon: e.target.value })} style={input} /></label>
          <label>Couleur<input type="color" value={form.color} onChange={e => setForm({ ...form, color: e.target.value })} style={{ ...input, height: 44, padding: 4 }} /></label>
          <label>Ordre d'affichage<input type="number" min={0} max={999} value={form.sort_order} onChange={e => setForm({ ...form, sort_order: Number(e.target.value) })} style={input} /></label>
        </div>
        <label style={{ display: "block", marginTop: 14 }}>Présentation<textarea rows={3} maxLength={700} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={{ ...input, resize: "vertical" }} /></label>
        <label style={{ display: "block", marginTop: 14 }}>Mission du département<textarea rows={4} maxLength={1000} value={form.mission} onChange={e => setForm({ ...form, mission: e.target.value })} style={{ ...input, resize: "vertical" }} /></label>
        <label style={{ display: "flex", alignItems: "center", gap: 9, marginTop: 15 }}><input type="checkbox" checked={form.is_active} onChange={e => setForm({ ...form, is_active: e.target.checked })} /> Département actif et visible publiquement</label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 9, marginTop: 17 }}>
          <button disabled={busy} className="mc-member-btn" style={{ margin: 0 }}>{busy ? "Enregistrement…" : editing ? "Enregistrer les modifications" : "Créer le département"}</button>
          {editing && <button type="button" onClick={reset} className="mc-member-btn" style={{ margin: 0, background: "#e8edf5", color: "#08245c" }}>Annuler</button>}
        </div>
        {message && <p role="status" style={{ marginTop: 13, fontWeight: 700, color: "#294267" }}>{message}</p>}
      </form>

      <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, alignItems: "end", marginBottom: 13 }}>
        <h2 style={{ fontSize: 22, color: "#08245c", fontWeight: 900, margin: 0 }}>Départements enregistrés ({items.length})</h2>
        <span style={{ fontSize: 12, color: "#718099" }}>{items.filter(item => item.is_active).length} actifs · {items.filter(item => !item.is_active).length} désactivés</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(245px,1fr))", gap: 13 }}>
        {items.map(item => <article className="panel" key={item.id} style={{ padding: 18, borderTop: "4px solid " + item.color }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
            <span style={{ width: 42, height: 42, borderRadius: 12, display: "grid", placeItems: "center", background: item.color + "18", color: item.color, fontSize: 22 }}>{item.icon}</span>
            <b style={{ fontSize: 11, color: item.is_active ? "#16834a" : "#8a5b16" }}>{item.is_active ? "Actif" : "Désactivé"}</b>
          </div>
          <h3 style={{ fontSize: 18, color: "#08245c", margin: "13px 0 6px" }}>{item.name}</h3>
          <p style={{ fontSize: 12, color: "#65738c", lineHeight: 1.6 }}>{item.description || "Aucune présentation renseignée."}</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
            <button type="button" onClick={() => edit(item)} className="mc-member-btn" style={{ margin: 0 }}>Modifier</button>
            <button type="button" disabled={busy} onClick={() => toggle(item)} className="mc-member-btn" style={{ margin: 0, background: "#edf2fb", color: "#08245c" }}>{item.is_active ? "Désactiver" : "Activer"}</button>
            <button type="button" disabled={busy} onClick={() => remove(item)} className="mc-member-btn" style={{ margin: 0, background: "#fff0f0", color: "#a12626" }}>Supprimer</button>
          </div>
        </article>)}
      </div>
      {!items.length && <p className="panel" style={{ padding: 20 }}>Aucun département enregistré. Exécutez la migration Supabase pour charger le catalogue initial.</p>}
    </div>
  );
}
