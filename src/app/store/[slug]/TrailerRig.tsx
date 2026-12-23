"use client";
// O trailer de verdade, recortado da foto, chega rodando quando a seção de eventos aparece.
import { useEffect, useRef, useState } from "react";
import type { Trailer } from "@/lib/trailer";

export function TrailerRig({ rig, alt }: { rig: Trailer["rig"]; alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"" | "away" | "in">(""); // sem JavaScript o trailer já aparece estacionado
  useEffect(() => {
    const el = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || el.getBoundingClientRect().top < innerHeight) return;
    setState("away");
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setState("in"); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const photo = <image href={rig.img} width={rig.w} height={rig.h} />;
  return (
    <div className={`tk-rig ${state}`} ref={ref}>
      <svg viewBox={rig.view} role="img" aria-label={alt}>
        <defs>
          <clipPath id="tk-body"><path d={rig.body} />{rig.tyres.map(([x, y, a, b]) => <ellipse key={x} cx={x} cy={y} rx={a} ry={b} />)}</clipPath>
          {rig.rims.map(([x, y, a, b], i) => <clipPath key={x} id={`tk-rim${i}`}><ellipse cx={x} cy={y} rx={a} ry={b} /></clipPath>)}
        </defs>
        <g clipPath="url(#tk-body)">{photo}</g>
        {/* A roda aparece um pouco de lado: o giro é feito como círculo e depois achatado. */}
        {rig.rims.map(([x, y, a, b], i) => <g key={x} transform={`translate(${x} ${y}) scale(${a / b} 1)`}><g className="tk-spin"><g transform={`scale(${b / a} 1) translate(${-x} ${-y})`} clipPath={`url(#tk-rim${i})`}>{photo}</g></g></g>)}
      </svg>
    </div>
  );
}
