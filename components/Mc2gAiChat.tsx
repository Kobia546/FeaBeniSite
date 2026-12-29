"use client";

import { useState } from "react";

type Message = { role: "user" | "assistant"; content: string };
const WHATSAPP = "2250708170217";

export default function Mc2gAiChat() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Bonjour et bienvenue à la MC2G ! Je suis votre assistant virtuel. Comment puis-je vous aider ?" },
  ]);
  const [loading, setLoading] = useState(false);
  const [handoff, setHandoff] = useState(false);

  async function sendMessage(event: React.FormEvent) {
    event.preventDefault();
    const question = input.trim();
    if (!question || loading) return;
    const next = [...messages, { role: "user" as const, content: question }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.slice(-12) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Réponse indisponible.");
      setMessages([...next, { role: "assistant", content: data.answer }]);
      setHandoff(Boolean(data.handoff));
    } catch {
      setMessages([...next, { role: "assistant", content: "Je rencontre une difficulté technique. Pour obtenir de l'aide, vous pouvez contacter directement l'équipe MC2G sur WhatsApp." }]);
      setHandoff(true);
    } finally {
      setLoading(false);
    }
  }

  const whatsappText = encodeURIComponent("Bonjour MC2G, je viens du Tchat IA du site. Voici ma demande :\n\n" + messages.filter(m => m.role === "user").map(m => m.content).join("\n"));
  const whatsappUrl = `https://wa.me/${WHATSAPP}?text=${whatsappText}`;

  return (
    <div className="mc-ai-chat-root">
      {open && <section className="mc-ai-chat-window" aria-label="Tchat IA MC2G">
        <header className="mc-ai-chat-header">
          <div><strong>Assistant IA MC2G</strong><small>Votre assistant communautaire</small></div>
          <button type="button" onClick={() => setOpen(false)} aria-label="Fermer le tchat">×</button>
        </header>
        <div className="mc-ai-chat-messages" aria-live="polite">
          {messages.map((message, index) => <div key={index} className={`mc-ai-message ${message.role}`}>{message.content}</div>)}
          {loading && <div className="mc-ai-message assistant">Je réfléchis à votre demande…</div>}
        </div>
        {handoff && <div className="mc-ai-handoff"><p>Cette demande mérite un accompagnement personnalisé. Notre équipe pourra vous répondre sur WhatsApp.</p><a href={whatsappUrl} target="_blank" rel="noreferrer">Continuer sur WhatsApp ↗</a></div>}
        <form className="mc-ai-chat-form" onSubmit={sendMessage}>
          <input value={input} onChange={event => setInput(event.target.value)} placeholder="Écrivez votre question…" maxLength={1200} aria-label="Votre message" />
          <button type="submit" disabled={loading || !input.trim()} aria-label="Envoyer">➤</button>
        </form>
        <small className="mc-ai-chat-disclaimer">Ne partagez pas d’informations sensibles. Pour une urgence ou un accompagnement personnel, contactez l’équipe MC2G.</small>
      </section>}
      <button className="mc-ai-chat-launcher" type="button" onClick={() => setOpen(value => !value)} aria-expanded={open}>
        <span aria-hidden="true">✦</span>{open ? "Fermer" : "Tchat IA"}
      </button>
    </div>
  );
}
