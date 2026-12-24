"use client";
import { useEffect, useRef, useState } from "react";
import { Flame, MessageCircle, Paperclip, Send, Sparkles } from "lucide-react";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";

type Message = { id: number; role: "assistant" | "user"; text: string; time: string };
const initial: Message[] = [
  { id: 1, role: "assistant", text: "¡Hola! ✨ Soy Cozy. Puedo ayudarte a preparar intenciones, textos para redes o el seguimiento de una sesión. ¿Qué necesitas hoy?", time: "" },
];
const conversations = ["Círculo de luna nueva", "Ritual de intención", "Ideas para contenido", "Bienestar y descanso"];
const INSPIRATIONS = [
  "Ayúdame a redactar una intención para la próxima Luna Llena.",
  "Sugiere tres preguntas conscientes para abrir una lectura de runas.",
  "Propón un mensaje cálido de seguimiento post-sesión para mis consultantes.",
];
export default function CozyPage() {
  const [messages, setMessages] = useState(initial); const [text, setText] = useState(""); const [active, setActive] = useState(conversations[0]); const [inspIndex, setInspIndex] = useState(0); const scroll = useRef<HTMLDivElement>(null);
  useEffect(() => scroll.current?.scrollIntoView({ behavior: "smooth" }), [messages]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const send = async (event: React.FormEvent) => {
    event.preventDefault();
    const value = text.trim();
    if (!value || pending) return;

    const now = () => new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" });
    const userMessage: Message = { id: Date.now(), role: "user", text: value, time: now() };
    const history = [...messages, userMessage];
    setMessages(history);
    setText("");
    setPending(true);
    setError("");

    try {
      // Mismo endpoint que usa el widget público: el servidor decide si responde
      // el modelo de lenguaje o el respondedor local con el contexto real.
      const response = await fetch("/api/cozy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history
            .filter((message) => message.text.trim().length > 0)
            .map((message) => ({ role: message.role, content: message.text })),
        }),
      });
      if (!response.ok) throw new Error("Cozy no pudo responder.");
      const data = (await response.json()) as { reply?: string };
      const reply = (data.reply ?? "").trim();
      if (!reply) throw new Error("Cozy no devolvió texto.");
      setMessages((list) => [...list, { id: Date.now() + 1, role: "assistant", text: reply, time: now() }]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo hablar con Cozy.");
    } finally {
      setPending(false);
    }
  };

  const handleInspire = () => {
    setText(INSPIRATIONS[inspIndex % INSPIRATIONS.length]);
    setInspIndex((n) => n + 1);
  };
  return <div className="-mx-4 -my-6 flex sm:-mx-6 lg:-mx-8 lg:-my-8 h-[calc(100vh-68px)] min-h-[560px] overflow-hidden rounded-none bg-white"><aside className="hidden w-72 shrink-0 border-r border-dk-oro/40 bg-dk-arena p-5 md:block"><div className="mb-7 flex items-center gap-3"><span className="grid size-10 place-items-center bg-transparent text-[#FF7300]"><Flame size={26} className="text-[#FF7300] cozy-flame-live"/></span><div><h1 className="font-display text-2xl font-normal text-dk-cafe">Cozy</h1><p className="text-xs text-dk-humo">Tu compañera de camino</p></div></div><Button className="mb-6 w-full" variant="outline" onClick={() => { setActive("Nueva conversación"); setMessages([{ id: Date.now(), role: "assistant", text: "Estoy aquí para escucharte. ¿Qué tienes en mente?", time: "Ahora" }]); }}><MessageCircle size={16}/>Nueva conversación</Button><p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-[.18em] text-dk-cafe">Recientes</p><nav className="space-y-1">{conversations.map((conversation) => <button key={conversation} type="button" onClick={() => setActive(conversation)} className={`w-full cursor-pointer truncate rounded-xl px-3 py-2.5 text-left text-sm ${active === conversation ? "bg-white font-medium text-dk-cafe" : "text-dk-cafe hover:bg-dk-arena/60"}`}><MessageCircle size={14} className="mr-2 inline opacity-50"/>{conversation}</button>)}</nav></aside>
    <section className="flex min-w-0 flex-1 flex-col"><header className="flex items-center justify-between border-b border-dk-oro/40 bg-dk-arena px-5 py-4 sm:px-8"><div><p className="text-sm font-semibold text-dk-cafe">{active}</p><p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#22603a]"><span className="size-1.5 rounded-full bg-[#2f7a4f]"/>Cozy está aquí para ti</p></div><Button type="button" variant="ghost" size="sm" onClick={handleInspire}><Sparkles size={16}/>Inspirarme</Button></header>
      <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-8">{messages.map((message) => <div key={message.id} className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}>{message.role === "assistant" && <span className="mt-1 grid size-8 shrink-0 place-items-center bg-transparent text-[#FF7300]"><Flame size={18} className="text-[#FF7300] cozy-flame-live"/></span>}<div className={`max-w-[min(80%,640px)] rounded-2xl px-4 py-3 ${message.role === "user" ? "rounded-br-sm border border-dk-oro/40 bg-dk-oro/15 text-dk-cafe" : "rounded-bl-sm border border-dk-oro/40 bg-white"}`}><p className="whitespace-pre-wrap text-sm leading-6">{message.text}</p><p className={`mt-2 text-right text-[10px] ${message.role === "user" ? "text-dk-cafe" : "text-dk-cafe"}`}>{message.time}</p></div></div>)}<div ref={scroll}/></div>
      <form onSubmit={send} className="border-t border-dk-oro/40 bg-white p-4 sm:px-8 sm:py-5">{error && <p role="alert" className="mx-auto mb-3 max-w-4xl rounded-xl border border-[#E4B7A9] bg-[#FBEFEC] px-4 py-2 text-sm text-[#8A3B23]">{error}</p>}<div className="mx-auto flex max-w-4xl items-center gap-2 rounded-2xl border border-dk-oro/40 bg-dk-arena p-2"><button type="button" disabled aria-disabled="true" aria-label="Adjuntar archivo (Próximamente)" title="Adjuntar archivo · Próximamente" className="cursor-not-allowed rounded-lg p-2 text-dk-cafe opacity-50"><Paperclip size={18}/></button><Input value={text} onChange={(e) => setText(e.target.value)} className="h-11 border-0 bg-transparent shadow-none focus:ring-0" placeholder="Escribe tu mensaje a Cozy..."/><Button type="submit" size="sm" aria-label="Enviar mensaje" disabled={pending || !text.trim()} className="size-10 rounded-xl p-0"><Send size={17}/></Button></div><p className="mt-2 text-center text-[10px] text-dk-cafe">Cozy es una asistente virtual. Las respuestas en este panel interno son de demostración.</p></form>
    </section></div>;
}
