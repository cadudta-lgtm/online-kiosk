"use client";
// Capa: o visitante escolhe o número do rótulo e vê a embalagem ao lado do mesmo círculo, em tamanho grande.
import { useState } from "react";
import type { AcaiPack, AcaiRange } from "@/lib/acaiRange";

export function AcaiStage({ stage, packs }: { stage: AcaiRange["stage"]; packs: AcaiPack[] }) {
  const options = stage.map((s) => ({ ...s, packs: s.show.map((id) => packs.find((p) => p.id === id)).filter((p): p is AcaiPack => !!p) })).filter((s) => s.packs.length > 0);
  const [n, setN] = useState(options.at(-1)?.number);
  const on = options.find((o) => o.number === n) ?? options.at(-1);
  if (!on) return null;
  const lead = on.packs[0];
  return (
    <div className="czl-stage">
      <div className="czl-show" key={on.number}>
        <div className="czl-disc" style={{ background: lead.tone }} aria-hidden="true"><span>Açaí</span><b>{on.number}</b></div>
        <div className={`czl-packs n${on.packs.length}`}>{on.packs.map((p) => <img key={p.id} src={p.img} alt={p.alt} width={p.w} height={p.h} fetchPriority="high" />)}</div>
      </div>
      <div className="czl-pick">
        <p id="czl-pick-label">Pick a number</p>
        <div role="group" aria-labelledby="czl-pick-label">
          {options.map((o) => <button key={o.number} type="button" aria-pressed={o.number === on.number} aria-label={`Açaí ${o.number}`} onClick={() => setN(o.number)} style={{ "--tone": o.packs[0].tone, "--on": o.packs[0].dark ? "#2b0f3a" : "#fff" } as React.CSSProperties}>{o.number}</button>)}
        </div>
        <p className="czl-now" role="status">{on.packs.map((p) => p.name).join(" and ")}</p>
      </div>
    </div>
  );
}
