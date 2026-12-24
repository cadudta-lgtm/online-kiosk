"use client";
// Capa em movimento: fotos grandes que deslizam sozinhas, com um zoom lento. Param com o botão, com a aba escondida e para quem pede menos movimento.
import { useEffect, useRef, useState } from "react";
import { CaretLeft, CaretRight, Pause, Play } from "@phosphor-icons/react/dist/ssr";

export type Slide = { img: string; pos?: string; mpos?: string };
const EVERY = 6000;

export function HeroSlides({ slides }: { slides: Slide[] }) {
  const n = slides.length;
  const [at, setAt] = useState({ now: 0, before: -1 });
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false); // as outras fotos só baixam depois da primeira
  const touch = useRef<number | null>(null);
  const go = (step: number) => { setReady(true); setAt((v) => ({ now: (v.now + step + n) % n, before: v.now })); };

  useEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(true);
    const t = setTimeout(() => setReady(true), 1200);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!playing || n < 2) return;
    const t = setTimeout(() => { if (!document.hidden) setAt((v) => ({ now: (v.now + 1) % n, before: v.now })); else setAt((v) => ({ ...v })); }, EVERY);
    return () => clearTimeout(t);
  }, [playing, at, n]);

  // Cada foto fica à esquerda (-1), no centro (0) ou à direita (1); só as duas que se cruzam andam.
  const side = (i: number) => { const d = (i - at.now + n) % n; return d === 0 ? 0 : n > 2 && d === n - 1 ? -1 : n === 2 && i === at.before ? -1 : 1; };

  return (
    <div className={`br-slides${playing ? " playing" : ""}`}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - (touch.current ?? 0); if (n > 1 && Math.abs(d) > 45) go(d < 0 ? 1 : -1); }}>
      {slides.map((s, i) => (i === 0 || ready) && (
        <div key={s.img} className={`br-slide${i === at.now ? " on" : ""}`} aria-hidden="true"
          style={{ transform: `translateX(${side(i) * 100}%)`, transition: i === at.now || i === at.before ? undefined : "none" }}>
          <img src={s.img} alt="" fetchPriority={i === 0 ? "high" : undefined} style={{ "--pos": s.pos, "--mpos": s.mpos ?? s.pos } as React.CSSProperties} />
        </div>
      ))}
      {n > 1 && (
        <div className="br-slide-nav">
          <button type="button" aria-label="Previous photo" onClick={() => go(-1)}><CaretLeft size={26} weight="bold" /></button>
          <button type="button" aria-label="Next photo" onClick={() => go(1)}><CaretRight size={26} weight="bold" /></button>
          <button type="button" className="br-slide-play" aria-label={playing ? "Pause the photos" : "Play the photos"} onClick={() => setPlaying(!playing)}>{playing ? <Pause size={18} weight="fill" /> : <Play size={18} weight="fill" />}</button>
        </div>
      )}
    </div>
  );
}
