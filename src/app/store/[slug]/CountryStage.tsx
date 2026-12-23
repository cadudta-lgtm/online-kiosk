"use client";
// Topo do tema "world": a paisagem, a frase e os produtos mudam conforme o país escolhido.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";

export type StageCountry = { name: string; flag: string; color: string; img: string; sm: string; line: string; href: string; items: { title: string; price: string; img: string; href: string }[] };

export function CountryStage({ countries, children }: { countries: StageCountry[]; children: React.ReactNode }) {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const [ready, setReady] = useState(false); // as outras paisagens só carregam depois da primeira
  const tabs = useRef<HTMLDivElement>(null);
  const n = countries.length;
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 1500);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!auto || n < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((v) => (v + 1) % n), 7000);
    return () => clearInterval(t);
  }, [auto, n]);
  const pick = (k: number) => { setAuto(false); setReady(true); setI((k + n) % n); };
  const onKey = (e: React.KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    pick(i + step);
    tabs.current?.querySelectorAll("button")[(i + step + n) % n]?.focus();
  };
  const c = countries[i];
  return (
    <section className="wd-stage" style={{ "--c": c.color } as React.CSSProperties} onPointerEnter={(e) => { if (e.pointerType === "mouse") setAuto(false); }} onFocus={() => setAuto(false)}>
      <div className="wd-views" aria-hidden="true">
        {countries.map((x, k) => (k === 0 || ready) && (
          <picture key={x.name} className={k === i ? "on" : undefined}>
            <source media="(max-width: 760px)" srcSet={x.sm} />
            <img src={x.img} alt="" />
          </picture>
        ))}
      </div>
      <div className="wd-intro">{children}</div>
      <div className="wd-shelf" id="wd-shelf" role="tabpanel" aria-label={c.name} key={c.name}>
        <div className="wd-shelf-head">
          <h2>{c.name}</h2>
          <p>{c.line}</p>
        </div>
        <ul>
          {c.items.map((p) => (
            <li key={p.href}><Link href={p.href}><span><img src={p.img} alt="" /></span><b>{p.title}</b><em>{p.price}</em></Link></li>
          ))}
        </ul>
        <Link href={c.href} className="wd-all">Shop {c.name}</Link>
      </div>
      <div className="wd-tabs" role="tablist" aria-label="Choose a country" ref={tabs} onKeyDown={onKey}>
        {countries.map((x, k) => (
          <button key={x.name} type="button" role="tab" aria-selected={k === i} aria-controls="wd-shelf" tabIndex={k === i ? 0 : -1} onClick={() => pick(k)}>
            <img src={x.flag} alt="" /><span>{x.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
