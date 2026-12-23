"use client";
// O que entra em cada limpeza, cômodo por cômodo. As tarefas que só a limpeza escolhida tem ficam marcadas.
import { useState } from "react";
import { Check } from "@phosphor-icons/react";
import type { Cleaner } from "@/lib/cleaners";

export function RoomByRoom({ included, rooms }: Pick<Cleaner, "included" | "rooms">) {
  const [id, setId] = useState(included[0].id);
  const now = included.find((c) => c.id === id)!;
  const extra = rooms.some((r) => now.rooms[r.id].some((t) => t.extra));
  return (
    <section id="included" className="gs-in gs-rooms">
      <div className="gs-rooms-top">
        <h2>What gets cleaned</h2>
        <div className="gs-seg" role="group" aria-label="Type of clean">
          {included.map((c) => <button key={c.id} type="button" aria-pressed={c.id === id} onClick={() => setId(c.id)}>{c.name}</button>)}
        </div>
      </div>
      <ul className="gs-room-list" aria-live="polite">
        {rooms.map((r) => (
          <li key={r.id}>
            <img src={r.photo.img} alt={r.photo.alt} width={r.photo.w} height={r.photo.h} loading="lazy" />
            <h3>{r.name}</h3>
            <ul key={id}>{now.rooms[r.id].map((t) => <li key={t.t} className={t.extra ? "gs-extra" : undefined}><Check size={20} weight="bold" aria-hidden="true" /><span><i>{t.t}</i></span></li>)}</ul>
          </li>
        ))}
      </ul>
      <div className="gs-rooms-foot">
        <a href="#quote" className="gs-link" data-clean={id}>Get a quote for this clean</a>
        {extra && <p><mark>Highlighted</mark> tasks are only in the deep clean.</p>}
      </div>
    </section>
  );
}
