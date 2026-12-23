"use client";
// Capa: um quadro por área do salão. Troca sozinha, para quando a pessoa mexe, aceita dedo, setas do teclado e nomes embaixo.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Spa } from "@/lib/spas";

const EVERY = 7000;

export function SpaCarousel({ slides, base, children }: { slides: Spa["slides"]; base: string; children?: React.ReactNode }) {
  const [at, setAt] = useState(0);
  const [play, setPlay] = useState(false); // só no navegador, e só se a pessoa aceita movimento
  const [hold, setHold] = useState(false);
  const x = useRef<number | null>(null);
  const go = (i: number) => { setPlay(false); setAt((i + slides.length) % slides.length); };

  useEffect(() => setPlay(!matchMedia("(prefers-reduced-motion: reduce)").matches), []);
  useEffect(() => {
    if (!play || hold) return;
    const t = setTimeout(() => { if (!document.hidden) setAt((i) => (i + 1) % slides.length); }, EVERY);
    return () => clearTimeout(t);
  }, [play, hold, at, slides.length]);

  return (
    <section className="du-car" aria-roledescription="carousel" aria-label="What the salon does"
      onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}
      onKeyDown={(e) => { if (e.key === "ArrowRight") go(at + 1); if (e.key === "ArrowLeft") go(at - 1); }}
      onTouchStart={(e) => { x.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - (x.current ?? 0); if (x.current !== null && Math.abs(d) > 50) go(at + (d < 0 ? 1 : -1)); x.current = null; }}>
      <div className="du-car-slides">
        {slides.map((s, i) => {
          const H = i === 0 ? "h1" : "h2", tall = s.photo.h > s.photo.w;
          return (
            <div key={s.tab} className={`du-slide${i === at ? " on" : ""}`} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`} aria-hidden={i !== at} inert={i !== at}>
              <img className="du-slide-bg" src={s.bg} alt="" loading={i === 0 ? undefined : "lazy"} />
              <div className="du-in">
                <div className="du-slide-text">
                  <H>{s.title}</H>
                  <p>{s.text}</p>
                  <div className="du-actions">
                    <Link href={`${base}?page=${s.page}`} className="du-btn">{s.button}</Link>
                    {i === 0 && <a href="#services" className="du-link">See the services</a>}
                  </div>
                </div>
                <img className={tall ? "du-slide-photo tall" : "du-slide-photo"} src={s.photo.img} alt={s.photo.alt} width={s.photo.w} height={s.photo.h} loading={i === 0 ? undefined : "lazy"} />
              </div>
            </div>
          );
        })}
      </div>
      <div className="du-in du-car-foot">
        <div className="du-car-tabs" role="group" aria-label="Choose a slide">
          {slides.map((s, i) => <button key={s.tab} type="button" aria-pressed={i === at} className={play && !hold && i === at ? "run" : undefined} style={{ "--every": `${EVERY}ms` } as React.CSSProperties} onClick={() => go(i)}><span>{s.tab}</span></button>)}
        </div>
        <button type="button" className="du-car-play" onClick={() => setPlay((v) => !v)} aria-label={play ? "Pause the slides" : "Play the slides"}><i className={play ? "pause" : "play"} aria-hidden="true" /></button>
        {children}
      </div>
    </section>
  );
}
