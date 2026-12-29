"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Visual = {
  id: string; title: string; description: string | null; image_path: string;
  placement: "hero" | "gallery" | "event" | "leader"; media_type:"image"|"video"; alt_text: string;
  sort_order: number; is_active: boolean;
};

const emptyForm = { title: "", description: "", alt_text: "", placement: "gallery" as Visual["placement"], media_type:"image" as Visual["media_type"], sort_order: 0, is_active: true };

export default function VisualsManager({ initialVisuals }: { initialVisuals: Visual[] }) {
  const [visuals, setVisuals] = useState(initialVisuals);
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState<File | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const supabase = createClient();

  const imageUrl = (path: string) => supabase.storage.from("homepage-visuals").getPublicUrl(path).data.publicUrl;

  function startEdit(item: Visual) {
    setEditing(item.id);
    setForm({ title: item.title, description: item.description || "", alt_text: item.alt_text, placement: item.placement, media_type:item.media_type||"image", sort_order: item.sort_order, is_active: item.is_active });
    setFile(null);
    setMessage("");
  }

  function reset() { setEditing(null); setForm(emptyForm); setFile(null); }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing && !file) { setMessage("Sélectionnez une image avant l’enregistrement."); return; }
    setBusy(true); setMessage("");
    try {
      let imagePath = editing ? visuals.find(v => v.id === editing)!.image_path : "";
      if (file) {
        const allowed = form.media_type === "video" ? ["video/mp4","video/webm","video/quicktime"] : ["image/jpeg","image/png","image/webp"];
        const maxSize = form.media_type === "video" ? 50*1024*1024 : 10*1024*1024;
        if (!allowed.includes(file.type) || file.size > maxSize) throw new Error(form.media_type === "video" ? "Vidéo non acceptée. Utilisez MP4, WebM ou MOV, 50 Mo maximum." : "Image non acceptée. Utilisez JPG, PNG ou WEBP, 10 Mo maximum.");
        const extension = file.name.split(".").pop()?.toLowerCase() || (form.media_type==="video"?"mp4":"jpg");
        const path = `${form.placement}/${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await supabase.storage.from("homepage-visuals").upload(path, file, { upsert: false, contentType: file.type });
        if (uploadError) throw uploadError;
        imagePath = path;
      }
      const payload = { ...form, image_path: imagePath, description: form.description || null, updated_at: new Date().toISOString() };
      if (editing) {
        const { data, error } = await supabase.from("homepage_visuals").update(payload).eq("id", editing).select().single();
        if (error) throw error;
        const previous = visuals.find(v => v.id === editing)!;
        setVisuals(current => current.map(v => v.id === editing ? data as Visual : v));
        if (file && previous.image_path !== imagePath) await supabase.storage.from("homepage-visuals").remove([previous.image_path]);
      } else {
        const { data, error } = await supabase.from("homepage_visuals").insert(payload).select().single();
        if (error) throw error;
        setVisuals(current => [...current, data as Visual].sort((a,b) => a.sort_order-b.sort_order));
      }
      setMessage("Visuel enregistré."); reset();
    } catch (error) {
      const detail = error instanceof Error ? error.message : (error && typeof error === "object" && "message" in error ? String((error as { message: unknown }).message) : "Erreur inconnue");
      setMessage(`Enregistrement impossible : ${detail}`);
    }
    finally { setBusy(false); }
  }

  async function remove(item: Visual) {
    if (!window.confirm(`Supprimer le visuel « ${item.title} » ?`)) return;
    setBusy(true); setMessage("");
    const { error } = await supabase.from("homepage_visuals").delete().eq("id", item.id);
    if (error) { setMessage(error.message); setBusy(false); return; }
    await supabase.storage.from("homepage-visuals").remove([item.image_path]);
    setVisuals(current => current.filter(v => v.id !== item.id));
    if (editing === item.id) reset();
    setMessage("Visuel supprimé."); setBusy(false);
  }

  async function toggle(item: Visual) {
    const { error } = await supabase.from("homepage_visuals").update({ is_active: !item.is_active, updated_at: new Date().toISOString() }).eq("id", item.id);
    if (error) { setMessage(error.message); return; }
    setVisuals(current => current.map(v => v.id === item.id ? { ...v, is_active: !v.is_active } : v));
  }

  return <div className="wrap" style={{ maxWidth: 1120, margin: "0 auto", padding: "32px 20px" }}>
    <a href="/administration" style={{ color: "#174b91", fontWeight: 700 }}>← Tableau de bord</a>
    <p className="mc-eyebrow" style={{ marginTop: 24 }}>CONTENU DU SITE</p>
    <h1 style={{ color: "#08245c", fontSize: 32, fontWeight: 900 }}>Gestion des visuels</h1>
    <p className="muted">Ajoutez, modifiez, publiez ou retirez les photos et affiches visibles sur la page d’accueil.</p>
    <section aria-label="Repérage des emplacements sur l’accueil" style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(210px,1fr))",gap:12,margin:"18px 0"}}>{[{key:"hero",title:"1. Bannière principale",desc:"Défilement horizontal toutes les 15 secondes",icon:"▰"},{key:"leader",title:"2. Photos & vidéos du leader",desc:"Carrousel photos et courtes vidéos",icon:"▶"},{key:"gallery",title:"3. Galerie d’accueil",desc:"Sous la bannière",icon:"▦"},{key:"event",title:"4. Affiches / événements",desc:"Sous les accès rapides",icon:"▤"}].map(item=><button key={item.key} type="button" onClick={()=>setForm(current=>({...current,placement:item.key as Visual["placement"]}))} aria-pressed={form.placement===item.key} style={{textAlign:"left",padding:15,borderRadius:12,border:form.placement===item.key?"2px solid #d6a923":"1px solid #dce4ef",background:form.placement===item.key?"#fff8e5":"#fff",color:"#102b5c",cursor:"pointer"}}><span style={{fontSize:22,color:"#a47713"}}>{item.icon}</span><strong style={{display:"block",marginTop:7,fontSize:13}}>{item.title}</strong><small style={{display:"block",marginTop:4,color:"#718099"}}>{item.desc}</small><small style={{display:"block",marginTop:8,fontWeight:800,color:form.placement===item.key?"#946b08":"#54709a"}}>{form.placement===item.key?"Emplacement sélectionné":"Choisir cet emplacement"}</small></button>)}</section>\n    <form className="panel" onSubmit={save} style={{ padding: 22, margin: "24px 0" }}>
      <h2 style={{ fontSize: 21, fontWeight: 800 }}>{editing ? "Modifier un visuel" : "Ajouter un visuel"}</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 14 }}>
        <label>Titre<input required value={form.title} onChange={e => setForm({...form,title:e.target.value})} style={fieldStyle}/></label>
        <label>Emplacement<select value={form.placement} onChange={e => setForm({...form,placement:e.target.value as Visual["placement"]})} style={fieldStyle}><option value="gallery">Galerie d’accueil</option><option value="hero">Bannière principale</option><option value="leader">Photos & vidéos du leader</option><option value="event">Affiche / événement</option></select><small style={{display:"block",marginTop:7,color:"#65738c",fontSize:12,lineHeight:1.5}}>{form.placement === "hero" ? "Tout en haut de l’accueil. Plusieurs images défileront de droite à gauche toutes les 15 secondes." : form.placement === "leader" ? "Dans « Notre leader ». Photos et courtes vidéos défileront de droite à gauche toutes les 15 secondes." : form.placement === "gallery" ? "Dans la galerie « La vie de notre église », sous la bannière." : "Dans la rubrique « Affiches et événements », sous les accès rapides."}</small></label>
        <label>Ordre d’affichage<input type="number" value={form.sort_order} onChange={e => setForm({...form,sort_order:Number(e.target.value)})} style={fieldStyle}/></label>
        <label>Texte alternatif<input required value={form.alt_text} onChange={e => setForm({...form,alt_text:e.target.value})} placeholder="Description de l’image" style={fieldStyle}/></label>
      </div>
      <label style={{ display:"block", marginTop:14 }}>Description<textarea value={form.description} onChange={e => setForm({...form,description:e.target.value})} rows={3} style={{...fieldStyle,resize:"vertical"}}/></label>
      <label style={{ display:"block", marginTop:14 }}>Type de média<select value={form.media_type} onChange={e=>{setForm({...form,media_type:e.target.value as Visual["media_type"]});setFile(null)}} style={fieldStyle}><option value="image">Photo / image</option><option value="video">Courte vidéo</option></select></label>
      <label style={{ display:"block", marginTop:14 }}>Fichier {form.media_type==="video"?"vidéo (MP4, WebM ou MOV · 50 Mo max)":"image (JPG, PNG ou WebP · 10 Mo max)"} {editing ? "(facultatif pour conserver le média actuel)" : ""}<input type="file" accept={form.media_type==="video"?"video/mp4,video/webm,video/quicktime":"image/jpeg,image/png,image/webp"} onChange={e => setFile(e.target.files?.[0] || null)} style={{ display:"block", marginTop:8 }}/></label>
      <label style={{ display:"flex", alignItems:"center", gap:9, marginTop:16 }}><input type="checkbox" checked={form.is_active} onChange={e => setForm({...form,is_active:e.target.checked})}/> Publier sur le site</label>
      <div style={{ display:"flex", gap:10, marginTop:18, flexWrap:"wrap" }}><button disabled={busy} className="mc-member-btn" type="submit">{busy ? "Enregistrement…" : editing ? "Enregistrer les modifications" : "Ajouter le visuel"}</button>{editing && <button type="button" onClick={reset} className="mc-member-btn" style={{background:"#e8edf5",color:"#08245c"}}>Annuler</button>}</div>
      {message && <p role="status" style={{marginTop:12,fontWeight:700}}>{message}</p>}
    </form>
    <h2 style={{ color:"#08245c",fontSize:23,fontWeight:850,marginBottom:14 }}>Visuels enregistrés ({visuals.length})</h2>
    {visuals.length === 0 ? <p className="panel" style={{padding:20}}>Aucun visuel pour le moment.</p> : <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:16}}>
      {visuals.map(item => <article className="panel" key={item.id} style={{overflow:"hidden"}}>
        {item.media_type==="video"?<video src={imageUrl(item.image_path)} controls muted playsInline style={{width:"100%",height:210,objectFit:"contain",background:"#071b49"}}/>:<img src={imageUrl(item.image_path)} alt={item.alt_text} style={{width:"100%",height:210,objectFit:item.placement === "event" ? "contain" : "cover",background:item.placement === "event" ? "#f3f5f9" : "#e9eef6"}}/>}
        <div style={{padding:16}}>
          <div style={{display:"flex",justifyContent:"space-between",gap:8,alignItems:"center"}}><strong>{item.title}</strong><span style={{fontSize:12,color:item.is_active?"#16834a":"#8b5b16"}}>{item.is_active?"Publié":"Masqué"}</span></div>
          <p className="muted" style={{fontSize:13}}>{item.placement === "hero" ? "Bannière principale" : item.placement === "leader" ? "Photos & vidéos du leader" : item.placement === "gallery" ? "Galerie d’accueil" : "Affiche / événement"} · {item.media_type==="video"?"Vidéo":"Image"} · ordre {item.sort_order}</p>
          {item.description && <p>{item.description}</p>}
          <div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:12}}>
            <button type="button" onClick={() => startEdit(item)} className="mc-member-btn" style={{margin:0}}>Modifier</button>
            <button type="button" onClick={() => toggle(item)} className="mc-member-btn" style={{margin:0,background:"#e8edf5",color:"#08245c"}}>{item.is_active?"Masquer":"Publier"}</button>
            <button type="button" onClick={() => remove(item)} disabled={busy} className="mc-member-btn" style={{margin:0,background:"#fff0f0",color:"#a12626"}}>Supprimer</button>
          </div>
        </div>
      </article>)}
    </div>}
  </div>;
}

const fieldStyle: React.CSSProperties = { display:"block",width:"100%",padding:"11px 12px",marginTop:6,border:"1px solid #d8e0ec",borderRadius:9,background:"#fff",color:"#172b4d" };
