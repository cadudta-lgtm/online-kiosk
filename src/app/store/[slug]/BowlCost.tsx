"use client";
// Calculadora para cafés: quanto custa o açaí de cada porção e quantos potes a semana pede.
import { useState } from "react";
import Link from "next/link";
import type { Storefront } from "@/lib/storefronts";

const money = (n: number) => `$${n.toFixed(2)}`;

export function BowlCost({ c, href, all }: { c: NonNullable<Storefront["bowlCost"]>; href: string; all: string }) {
  const [t, setT] = useState(0);
  const [grams, setGrams] = useState(150);
  const [week, setWeek] = useState(100);
  const tub = c.tubs[t];
  const weekKg = (grams * week) / 1000;
  const packs = Math.ceil(weekKg / tub.kg - 1e-9);
  return (
    <section className="tr-cost" aria-labelledby="tr-cost" data-tubs={JSON.stringify(c.tubs)}>
      <div className="tr-cost-in">
        <h2 id="tr-cost">{c.title}</h2>
        <p>{c.text}</p>
        <div className="tr-seg" role="group" aria-label="Tub size">
          {c.tubs.map((x, i) => <button key={x.label} type="button" aria-pressed={i === t} onClick={() => setT(i)}><b>{x.label}</b><small>{x.note}</small></button>)}
        </div>
        <label>Açaí in each bowl <output data-out="grams">{grams} g</output>
          <input type="range" name="grams" min={70} max={350} step={10} value={grams} onChange={(e) => setGrams(+e.target.value)} />
        </label>
        <label>Bowls you sell in a week <output data-out="week">{week}</output>
          <input type="range" name="week" min={20} max={600} step={10} value={week} onChange={(e) => setWeek(+e.target.value)} />
        </label>
      </div>
      <div className="tr-cost-out" aria-live="polite">
        <p className="tr-cost-big"><b data-out="cost">{money((tub.price / tub.kg / 1000) * grams)}</b> of açaí in each bowl</p>
        <dl>
          <div><dt>Bowls from {tub.units > 1 ? "a pack" : "a tub"}</dt><dd data-out="bowls">{Math.floor((tub.kg * 1000) / grams + 1e-9)}</dd></div>
          <div><dt>Açaí you need in a week</dt><dd data-out="kg">{weekKg % 1 ? weekKg.toFixed(1) : weekKg} kg</dd></div>
          <div><dt>{tub.units > 1 ? "Packs of 6" : "Tubs"} to cover it</dt><dd data-out="packs">{packs}</dd></div>
        </dl>
        <Link href={href} className="sf-btn">Ask for a quote</Link>
        <Link href={all} className="tr-cost-all">See the açaí tubs</Link>
        <small>Before GST, freight and toppings.</small>
      </div>
    </section>
  );
}
