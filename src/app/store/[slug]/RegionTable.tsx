"use client";
// Capa do tema "chita": uma mesa de madeira farta, vista de cima. O cliente escolhe um estado no mapa (ou um prato da mesa) e ele vem para a esteira.
import { useState } from "react";
import Link from "next/link";
import { BRAZIL, BRAZIL_VIEW } from "@/lib/brazilMap";

export type Stop = { uf: string; state: string; dish: string; text: string; price: string; href: string; img: string; w: number };

export function RegionTable({ stops, children }: { stops: Stop[]; children: React.ReactNode }) {
  const [on, setOn] = useState(0);
  const [turned, setTurned] = useState(false); // a primeira foto já vem pronta do servidor, sem animação
  const cur = stops[on];
  const pick = (i: number) => { if (i !== on) { setTurned(true); setOn(i); } };
  const map = (
    <svg viewBox={BRAZIL_VIEW} aria-hidden="true">
      {Object.entries(BRAZIL).map(([uf, d]) => {
        const i = stops.findIndex((s) => s.uf === uf);
        return <path key={uf} d={d} className={i < 0 ? undefined : i === on ? "on" : "has"} onClick={i < 0 ? undefined : () => pick(i)} />;
      })}
    </svg>
  );

  return (
    <section className="ch-hero">
      <div className="ch-text">{children}</div>
      <div className="ch-cloth">
        {/* os outros pratos ficam em volta; um toque troca com o do meio */}
        {stops.map((s, i) => i !== on && (
          <button key={s.uf} type="button" className={`ch-side p${(i - on + stops.length) % stops.length}`} onClick={() => pick(i)} aria-label={`Serve ${s.dish}`}><img src={s.img} alt="" /></button>
        ))}
        <Link href={cur.href} className="ch-plate" style={{ "--w": `${cur.w}%` } as React.CSSProperties} tabIndex={-1} aria-hidden="true">
          <img key={cur.uf} className={turned ? "serve" : undefined} src={cur.img} alt="" fetchPriority="high" />
        </Link>
        <div className="ch-tag" aria-live="polite">
          <span>{cur.state}</span>
          <h2>{cur.dish}</h2>
          <p>{cur.text}</p>
          {map /* só no celular; no computador ele fica ao lado do texto */}
          <Link href={cur.href}>{cur.price} <u>See the dish</u></Link>
        </div>
      </div>
      <div className="ch-map">
        {map}
        <div role="group" aria-label="Choose a state of Brazil">
          {stops.map((s, i) => <button key={s.uf} type="button" aria-pressed={i === on} onClick={() => pick(i)}>{s.state}</button>)}
        </div>
      </div>
    </section>
  );
}
