"use client";
// Capa do rodízio: com o sinal no verde, um espeto novo desce para a mesa a cada poucos segundos; no amarelo, a mesa descansa.
import { useEffect, useState, type ReactNode } from "react";
import type { Shot } from "@/lib/rodizio";

const EVERY = 4600;

export function SkewerStage({ shots, children }: { shots: Shot[]; children: ReactNode }) {
  const [{ now, was }, setTurn] = useState({ now: 0, was: -1 });
  const [green, setGreen] = useState(true);
  const next = () => setTurn((t) => ({ now: (t.now + 1) % shots.length, was: t.now }));

  // Quem pede menos movimento encontra o sinal no amarelo; virar para o verde traz um espeto por vez.
  useEffect(() => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) setGreen(false); }, []);
  useEffect(() => {
    if (!green || shots.length < 2) return;
    const t = setInterval(() => { if (!document.hidden) next(); }, EVERY);
    return () => clearInterval(t);
  }, [green, shots.length]);
  const flip = () => { if (!green) next(); setGreen(!green); };

  return (
    <section className="mu-hero">
      <div className="mu-stage">
        {shots.map((s, i) => (
          <img key={s.img} src={s.img} srcSet={s.sm ? `${s.sm} 1024w, ${s.img} 1920w` : undefined} sizes="(max-width: 900px) 230vw, 80vw" alt={i === now ? s.alt : ""}
            className={i === now ? (was < 0 ? "on" : "on in") : i === was ? "was" : undefined} fetchPriority={i === 0 ? "high" : undefined} loading={i === 0 ? undefined : "lazy"}
            style={{ "--pos": s.pos, "--mpos": s.mpos ?? s.pos } as React.CSSProperties} />
        ))}
      </div>
      <div className="mu-hero-text">
        {children}
        <button type="button" className="mu-flip" aria-pressed={!green} onClick={flip}>
          <span className="mu-signal" aria-hidden="true"><i /></span>
          <span><b>{green ? "Green: keep it coming" : "Amber: taking a break"}</b><small>{green ? "Tap to flip the signal" : "Tap for the next skewer"}</small></span>
        </button>
      </div>
    </section>
  );
}
