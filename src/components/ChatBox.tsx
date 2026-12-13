"use client";

import { useEffect, useRef, useState } from "react";

type Msg = { id: string; senderId: string; body: string; createdAt: string };

export function ChatBox({ conversationId, me, initial }: { conversationId: string; me: string; initial: Msg[] }) {
  const [messages, setMessages] = useState<Msg[]>(initial);
  const [draft, setDraft] = useState("");
  const bottom = useRef<HTMLDivElement>(null);
  const url = `/api/conversations/${conversationId}/messages`;

  // Busca mensagens novas a cada 3s. Para tempo real de verdade, troque por Supabase Realtime ou websockets.
  useEffect(() => {
    const t = setInterval(async () => {
      const last = messages.at(-1)?.createdAt;
      const res = await fetch(last ? `${url}?after=${encodeURIComponent(last)}` : url);
      if (!res.ok) return;
      const { messages: fresh } = (await res.json()) as { messages: Msg[] };
      if (fresh.length) setMessages((m) => [...m, ...fresh.filter((f) => !m.some((x) => x.id === f.id))]);
    }, 3000);
    return () => clearInterval(t);
  }, [messages, url]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const body = draft.trim();
    if (!body) return;
    setDraft("");
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ body }) });
    if (res.ok) {
      const { message } = (await res.json()) as { message: Msg };
      setMessages((m) => [...m, message]);
    }
  }

  return (
    <div className="chat">
      <div className="chat-msgs">
        {messages.map((m) => (
          <div key={m.id} className={m.senderId === me ? "bubble me" : "bubble"}>
            {m.body}
            <time>{new Date(m.createdAt).toLocaleTimeString("en-NZ", { hour: "2-digit", minute: "2-digit" })}</time>
          </div>
        ))}
        <div ref={bottom} />
      </div>
      <p className="safety">Never pay in advance to someone you don't know. Kiosk does not process payments.</p>
      <form onSubmit={send} className="chat-form">
        <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Write a message…" aria-label="Message" />
        <button className="btn-accent">Send</button>
      </form>
    </div>
  );
}
