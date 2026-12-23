"use client";
// Carta de Auckland com as marinas. Escolher uma marina leva a carta até ela; a lista ao lado faz o mesmo, então o mapa nunca é o único caminho.
import { useEffect, useRef, useState } from "react";
import type { Marina } from "@/lib/boats";

type Box = [number, number, number, number];
const ALL: Box = [340, 215, 1390, 1946];   // de Sandspit a Pine Harbour, na proporção 5:7
const NEAR = 380;                          // largura da carta quando uma marina está escolhida
const near = (m: Marina): Box => [m.x - NEAR / 2, m.y - (NEAR * 1.4) / 2, NEAR, NEAR * 1.4];
const NAMES = [{ t: "Hauraki Gulf", x: 1270, y: 900 }, { t: "Rangitoto", x: 1155, y: 1712 }, { t: "Waiheke", x: 1618, y: 1700 }, { t: "Auckland", x: 850, y: 2010 }, { t: "North Shore", x: 720, y: 1690 }];

export function BoatChart({ list, value, onPick }: { list: Marina[]; value: string; onPick: (name: string) => void }) {
  const [box, setBox] = useState<Box>(ALL);
  const now = useRef<Box>(ALL);
  const chosen = list.find((m) => m.name === value);
  useEffect(() => {
    const to = chosen ? near(chosen) : ALL, from = now.current;
    const set = (b: Box) => { now.current = b; setBox(b); };
    if (from === to || matchMedia("(prefers-reduced-motion: reduce)").matches) { set(to); return; }
    let id = 0;
    const t0 = performance.now(), far = chosen && from[2] < ALL[2] * 0.6 ? 1 : 0; // entre duas marinas, a carta se afasta no meio do caminho
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 900), e = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
      const w = (from[2] + (to[2] - from[2]) * e) * (1 + far * 0.8 * Math.sin(Math.PI * k)), h = w * 1.4;
      const cx = from[0] + from[2] / 2, cy = from[1] + from[3] / 2, dx = to[0] + to[2] / 2, dy = to[1] + to[3] / 2;
      set(k === 1 ? to : [cx + (dx - cx) * e - w / 2, cy + (dy - cy) * e - h / 2, w, h]);
      if (k < 1) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [chosen]);

  const u = box[2] / 500; // tamanho de texto e pontos constante na tela, qualquer que seja a aproximação
  return (
    <div className="mr-chart">
      <svg viewBox={box.join(" ")} role="img" aria-label={`Chart of Auckland with ${list.length} marinas${chosen ? `, centred on ${chosen.name}` : ""}`}>
        <image href="/boats/auckland-chart.svg" width="1792" height="2560" />
        {NAMES.map((n) => <text key={n.t} transform={`translate(${n.x} ${n.y}) scale(${u})`} fontSize="20" className={n.t === "Hauraki Gulf" ? "sea" : "land"}>{n.t}</text>)}
        {list.filter((m) => m !== chosen).map((m) => (
          <g key={m.name} onClick={() => onPick(m.name)} className="pin"><circle cx={m.x} cy={m.y} r={18 * u} fill="transparent" /><circle cx={m.x} cy={m.y} r={7 * u} strokeWidth={2.5 * u} /></g>
        ))}
        {chosen && (
          <g className="pin on"><circle cx={chosen.x} cy={chosen.y} r={22 * u} className="halo" /><circle cx={chosen.x} cy={chosen.y} r={10 * u} strokeWidth={3 * u} />
            <text x={chosen.x} y={chosen.y - 34 * u} fontSize={27 * u} strokeWidth={7 * u}>{chosen.name}</text></g>
        )}
      </svg>
      {chosen && <button type="button" onClick={() => onPick("")}>Show the whole chart</button>}
    </div>
  );
}
