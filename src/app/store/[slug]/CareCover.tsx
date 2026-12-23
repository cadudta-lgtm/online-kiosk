"use client";
// Capa: três ambientes lado a lado (empilhados no celular). O escolhido abre, os outros viram faixas.
import { useState } from "react";
import type { CareService } from "@/lib/careTeams";

export function CareCover({ services }: { services: Pick<CareService, "id" | "name" | "short" | "cover">[] }) {
  const [on, setOn] = useState(services[0].id);
  return (
    <ul className="at-panels">
      {services.map((s, i) => (
        <li key={s.id} className={s.id === on ? "on" : undefined} onPointerEnter={(e) => { if (e.pointerType === "mouse") setOn(s.id); }}>
          <img src={s.cover.img} alt={s.cover.alt} width={s.cover.w} height={s.cover.h} style={{ objectPosition: s.cover.pos }} fetchPriority={i === 0 ? "high" : undefined} />
          <button type="button" aria-expanded={s.id === on} onClick={() => setOn(s.id)}>{s.name}</button>
          <div inert={s.id !== on}><p>{s.short}</p><a href={`#${s.id}`}>See what we clean</a></div>
        </li>
      ))}
    </ul>
  );
}
