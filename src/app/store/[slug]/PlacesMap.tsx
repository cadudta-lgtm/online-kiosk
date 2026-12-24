"use client";
// Mapa da Nova Zelândia com as cidades que têm lojas parceiras; tocar na cidade mostra os endereços.
import { useState } from "react";
import { MapPin } from "@phosphor-icons/react";
import type { Storefront } from "@/lib/storefronts";

export function PlacesMap({ p }: { p: NonNullable<Storefront["places"]> }) {
  const [i, setI] = useState(0);
  const city = p.cities[i];
  return (
    <section className="wd-places" id="where-to-buy" aria-labelledby="wd-places">
      <div className="wd-map" aria-hidden="true">
        <img src={p.map} alt="" loading="lazy" />
        {p.cities.map((c, k) => (
          <button key={c.name} type="button" tabIndex={-1} className={k === i ? "on" : undefined} style={{ left: `${c.x}%`, top: `${c.y}%` }} onClick={() => setI(k)}><span>{c.name}</span></button>
        ))}
      </div>
      <div>
        <h2 id="wd-places">{p.title}</h2>
        <p>{p.text}</p>
        <div className="wd-cities" role="group" aria-label="Cities">
          {p.cities.map((c, k) => <button key={c.name} type="button" aria-pressed={k === i} onClick={() => setI(k)}>{c.name}</button>)}
        </div>
        <ul aria-live="polite">
          {city.shops.map((s) => (
            <li key={s.name}>
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.name}, ${s.address}, ${city.name}, New Zealand`)}`} target="_blank" rel="noopener noreferrer">
                <MapPin size={22} weight="fill" /><span><b>{s.name}</b>{s.address}</span><em>Directions</em>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
