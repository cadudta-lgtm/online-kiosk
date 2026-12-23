"use client";
// Banner carrossel do topo das lojas com tema: fotos que se alternam atrás do título.
import { useEffect, useState } from "react";
import Link from "next/link";

export type Slide = { img: string; label?: string; href?: string; pos?: string; sm?: string; mpos?: string; bg?: string; wide?: boolean };

export function HeroSlides({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = slides.length;
  useEffect(() => {
    if (n < 2 || paused) return;
    const t = setInterval(() => setI((v) => (v + 1) % n), 5500);
    return () => clearInterval(t);
  }, [n, paused]);
  const cur = slides[i];
  return (
    <>
      <div className="sf-slides" aria-hidden="true">
        {slides.map((s, k) => (
          <div key={s.img} className={`sf-slide${s.sm ? " has-sm" : ""}${s.bg ? " fit" : ""}${s.wide ? " wide" : ""}${k === i ? " on" : ""}`} style={{ ...(s.bg ? { "--img": `url("${s.img}")`, "--bg": s.bg } : { backgroundImage: `url("${s.img}")` }), ...(s.mpos ? { "--mpos": s.mpos } : {}), ...(s.pos ? { "--pos": s.pos } : {}), ...(s.sm ? { "--sm": `url("${s.sm}")` } : {}) } as React.CSSProperties} />
        ))}
      </div>
      {n > 1 && (
        <div className="sf-slide-ctl" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          {cur?.label && (cur.href ? <Link href={cur.href} className="sf-slide-cap">{cur.label} →</Link> : <span className="sf-slide-cap">{cur.label}</span>)}
          <button type="button" aria-label="Previous photo" onClick={() => setI((i - 1 + n) % n)}>‹</button>
          <div className="sf-slide-dots">
            {slides.map((s, k) => (
              <button key={s.img} type="button" aria-label={`Photo ${k + 1}`} aria-current={k === i} className={k === i ? "on" : ""} onClick={() => setI(k)} />
            ))}
          </div>
          <button type="button" aria-label="Next photo" onClick={() => setI((i + 1) % n)}>›</button>
        </div>
      )}
    </>
  );
}
