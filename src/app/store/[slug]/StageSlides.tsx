"use client";
// Banner das lojas de beleza (tema glow): as embalagens na frente, inteiras, e a modelo da campanha ao lado.
// As fotos de embalagem têm fundo branco: o "multiply" do glow.css faz esse branco sumir na cor clara do banner.
import { useEffect, useState } from "react";
import Link from "next/link";
import { Photo } from "./Photo";

export type StageSlide = { model: string; pos?: string; tint: string; label: string; price: string; href: string; packs: { src: string; x: number; size: number }[] };

export function StageSlides({ slides }: { slides: StageSlide[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = slides.length;
  useEffect(() => {
    if (n < 2 || paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((v) => (v + 1) % n), 6500);
    return () => clearInterval(t);
  }, [n, paused]);
  const hold = { onMouseEnter: () => setPaused(true), onMouseLeave: () => setPaused(false), onFocus: () => setPaused(true), onBlur: () => setPaused(false) };
  return (
    <>
      <div className="sf-slides" {...hold}>
        {slides.map((s, k) => (
          <Link key={s.label} href={s.href} className={`sf-slide gl-stage${k === i ? " on" : ""}`} style={{ backgroundColor: s.tint }}>
            <span className="gl-stage-model" style={{ backgroundImage: `url("${s.model}")`, backgroundPosition: s.pos }} />
            <span className="gl-stage-tag"><b>{s.label}</b><small>{s.price}</small></span>
            <span className="gl-stage-packs">
              {s.packs.map((p) => <span key={p.src} style={{ "--x": `${p.x}%`, "--s": p.size } as React.CSSProperties}><Photo src={p.src} lazy={false} /></span>)}
            </span>
          </Link>
        ))}
      </div>
      {n > 1 && (
        <div className="sf-slide-ctl" {...hold}>
          <button type="button" aria-label="Previous photo" onClick={() => setI((i - 1 + n) % n)}>‹</button>
          <div className="sf-slide-dots">
            {slides.map((s, k) => <button key={s.label} type="button" aria-label={`Photo ${k + 1}`} aria-current={k === i} className={k === i ? "on" : ""} onClick={() => setI(k)} />)}
          </div>
          <button type="button" aria-label="Next photo" onClick={() => setI((i + 1) % n)}>›</button>
        </div>
      )}
    </>
  );
}
