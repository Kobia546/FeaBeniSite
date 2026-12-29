import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
export const runtime = "nodejs";
type ChatMessage = { role: "user" | "assistant"; content: string };
export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "L’assistant IA n’est pas encore configuré." }, { status: 503 });
  let body: { messages?: ChatMessage[] };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Requête invalide." }, { status: 400 }); }
  const messages = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
  if (!messages.length || messages.some(m => !["user", "assistant"].includes(m.role) || typeof m.content !== "string" || m.content.length > 1200)) return NextResponse.json({ error: "Messages invalides." }, { status: 400 });
  let context = "Aucune donnée publique supplémentaire n’est disponible.";
  try {
    const supabase = await createClient();
    const [{ data: events }, { data: news }] = await Promise.all([
      supabase.from("church_events").select("title,description,starts_at,location").eq("published", true).gte("starts_at", new Date().toISOString()).order("starts_at", { ascending: true }).limit(8),
      supabase.from("church_news").select("title,excerpt,content,category,published_at").eq("published", true).order("published_at", { ascending: false }).limit(8),
    ]);
    context = JSON.stringify({ upcoming_events: events || [], published_news: news || [] }).slice(0, 12000);
  } catch {}
  const system = `Tu es l'assistant officiel MC2G Église en Ligne. Réponds en français, avec chaleur et concision. Utilise seulement le contexte public : ${context}. N'invente jamais horaires, événements, contacts, doctrines ou décisions officielles. Si une information manque, dis-le. Transfère vers WhatsApp pour demande complexe, personnelle, confidentielle, pastorale, urgente, suivi humain ou demande explicite de parler à quelqu'un. Ne collecte pas de détails confidentiels sur les demandes de prière. Réponds uniquement en JSON avec "answer" (texte) et "handoff" (booléen).`;
  try {
    const upstream = await fetch("https://api.openai.com/v1/chat/completions", { method: "POST", headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" }, body: JSON.stringify({ model: process.env.OPENAI_MODEL || "gpt-4o-mini", temperature: 0.3, response_format: { type: "json_object" }, messages: [{ role: "system", content: system }, ...messages] }), signal: AbortSignal.timeout(25000) });
    if (!upstream.ok) return NextResponse.json({ error: "Le service IA est momentanément indisponible." }, { status: 502 });
    const data = await upstream.json(); const raw = data.choices?.[0]?.message?.content; if (!raw) throw new Error("Réponse vide");
    const parsed = JSON.parse(raw);
    return NextResponse.json({ answer: String(parsed.answer || "Je n’ai pas pu répondre."), handoff: Boolean(parsed.handoff) });
  } catch { return NextResponse.json({ error: "Impossible de joindre l’assistant." }, { status: 502 }); }
}