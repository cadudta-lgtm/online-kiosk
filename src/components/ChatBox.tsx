"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n/client";

type Msg = { id: string; senderId: string; body: string; createdAt: string; flags?: string[] };
const WARN = { payment: "chat.warn.payment", link: "chat.warn.link", contact: "chat.warn.contact" } as const;

export function ChatBox({ conversationId, me, initial, disabled }: { conversationId: string; me: string; initial: Msg[]; disabled?: boolean }) {
  const { t, intl } = useI18n();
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
            <time>{new Date(m.createdAt).toLocaleTimeString(intl, { hour: "2-digit", minute: "2-digit" })}</time>
            {/* Aviso só para quem recebeu uma mensagem com sinal de golpe */}
            {m.senderId !== me && m.flags?.some((f) => f in WARN) && (
              <span className="chat-warn" role="note">
                ⚠ {m.flags.filter((f): f is keyof typeof WARN => f in WARN).map((f) => t(WARN[f])).join(" ")}
              </span>
            )}
          </div>
        ))}
        <div ref={bottom} />
      </div>
      <p className="safety">{t("chat.safety")}</p>
      {!disabled && (
        <form onSubmit={send} className="chat-form">
          <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={t("chat.placeholder")} aria-label={t("chat.label")} />
          <button className="btn-accent">{t("chat.send")}</button>
        </form>
      )}
      <p className="chat-privacy muted">{t("chat.privacy")} <a href="/privacy#chat-safety">{t("footer.privacy")}</a></p>
    </div>
  );
}
