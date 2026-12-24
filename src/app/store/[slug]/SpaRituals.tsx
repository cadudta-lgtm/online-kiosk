"use client";
// Rituais da casa: a pessoa escolhe um nome e vê a foto e o passo a passo.
import { useState } from "react";
import { type SpaItem, type SpaPhoto } from "@/lib/spas";
import { SpaPick } from "./SpaPick";

export type Ritual = { item: SpaItem; text: string; steps: string[]; photo: SpaPhoto };

export function SpaRituals({ items, shop }: { items: Ritual[]; shop: string }) {
  const [at, setAt] = useState(0);
  const r = items[at];
  return (
    <div className="du-rit">
      <div className="du-rit-names" role="group" aria-label="Rituals">
        {items.map((x, i) => <button key={x.item.id} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>{x.item.name}</button>)}
      </div>
      <div className="du-rit-photo">{items.map((x, i) => <img key={x.item.id} src={x.photo.img} alt={i === at ? x.photo.alt : ""} aria-hidden={i !== at} className={i === at ? "on" : undefined} width={x.photo.w} height={x.photo.h} loading="lazy" />)}</div>
      <div className="du-rit-text" aria-live="polite">
        <h3>{r.item.name}</h3>
        <p>{r.text}</p>
        <ol key={r.item.id}>{r.steps.map((s) => <li key={s}>{s}</li>)}</ol>
        <p className="du-rit-add">Add it to your visit</p>
        <SpaPick item={r.item} shop={shop} />
      </div>
    </div>
  );
}
