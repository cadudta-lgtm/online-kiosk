"use client";
// Capa: os quatro tamanhos, recortados, trocam no lugar. O botão leva o tamanho escolhido para o montador.
import { useState } from "react";
import type { Trailer } from "@/lib/trailer";
import { TrailerCut } from "./TrailerCut";

export function TrailerStage({ sizes }: { sizes: Trailer["sizes"] }) {
  const [at, setAt] = useState(sizes.length - 1);
  const pick = (i: number) => { setAt(i); dispatchEvent(new CustomEvent("tk-size", { detail: sizes[i].ad })); };
  return (
    <div className="tk-stage">
      <div className="tk-show">{sizes.map((s, i) => <div key={s.ad} className={i === at ? "on" : undefined}><TrailerCut cut={s.cut} id={`hero${i}`} alt={i === at ? `${s.name}, ${s.size.toLowerCase()}` : undefined} /></div>)}</div>
      <div className="tk-pick" role="group" aria-label="Sizes">{sizes.map((s, i) => <button key={s.ad} type="button" aria-pressed={i === at} onClick={() => pick(i)}><b>{s.name}</b><span>{s.size}</span></button>)}</div>
    </div>
  );
}
