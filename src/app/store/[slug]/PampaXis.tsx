"use client";
// O xis: as camadas começam separadas na frente do sol e se juntam conforme a pessoa rola a página.
import { useEffect, useRef } from "react";
import type { Layer } from "@/lib/pampa";

export function PampaXis({ layers }: { layers: Layer[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; // fica montado
    let frame = 0;
    const draw = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const seen = (innerHeight - r.top) / (innerHeight / 2 + r.height / 2); // 1 = centro do hambúrguer no centro da tela
      el.style.setProperty("--open", String(1 - Math.min(1, Math.max(0, (seen - 0.45) / 0.5))));
    };
    const ask = () => { frame ||= requestAnimationFrame(draw); };
    draw();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => { cancelAnimationFrame(frame); removeEventListener("scroll", ask); removeEventListener("resize", ask); };
  }, []);
  return (
    <div className="pa-sun" ref={ref}>
      <ol className="pa-stack" aria-label="Inside the Gaucho, from top to bottom">
        {layers.map((l, i) => <li key={i} className={`pa-${l.kind}`} style={{ "--n": i - (layers.length - 1) / 2 } as React.CSSProperties}><span>{l.name}</span></li>)}
      </ol>
    </div>
  );
}
