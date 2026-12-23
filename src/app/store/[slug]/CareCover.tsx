"use client";
// Capa de tela inteira: a cena muda conforme o tipo de lugar que o visitante escolhe.
import { useState } from "react";
import type { CareService } from "@/lib/careTeams";

export function CareCover({ services, title, sub, cta, whatsapp }: { services: Pick<CareService, "id" | "name" | "cover">[]; title: string; sub: string; cta: string; whatsapp?: string }) {
  const [on, setOn] = useState(services[0].id);
  const [seen, setSeen] = useState([services[0].id]); // as outras cenas só baixam quando alguém se interessa por elas
  const show = (id: string) => { setSeen((s) => (s.includes(id) ? s : [...s, id])); setOn(id); };
  return (
    <section className="at-cover">
      <div className="at-scenes">
        {services.filter((s) => seen.includes(s.id)).map((s) => (
          <img key={s.id} src={s.cover.img} alt={s.id === on ? s.cover.alt : ""} className={s.id === on ? "on" : undefined} style={{ objectPosition: s.cover.pos }} fetchPriority={s.id === services[0].id ? "high" : undefined} />
        ))}
      </div>
      <div className="at-cover-text">
        <h1>{title}</h1>
        <p>{sub}</p>
        <div className="at-actions"><a href="#quote" data-service={on} className="at-btn">{cta}</a>{whatsapp && <a href={whatsapp} className="at-link" target="_blank" rel="noopener noreferrer">WhatsApp</a>}</div>
      </div>
      <div className="at-tabs" role="group" aria-label="Kind of place">
        {services.map((s) => <button key={s.id} type="button" aria-pressed={s.id === on} onClick={() => show(s.id)} onPointerEnter={(e) => { if (e.pointerType === "mouse") show(s.id); }}>{s.name}</button>)}
      </div>
    </section>
  );
}
