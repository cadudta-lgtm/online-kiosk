"use client";
// A janela de atendimento: o toldo abre quando a página carrega, e as fotos trocam atrás do balcão.
import { useEffect, useState } from "react";
import { Pause, Play } from "@phosphor-icons/react";
import type { Shot } from "@/lib/trailer";

export function TrailerWindow({ shots }: { shots: Shot[] }) {
  const [at, setAt] = useState(0);
  const [run, setRun] = useState(false);
  useEffect(() => setRun(!matchMedia("(prefers-reduced-motion: reduce)").matches), []);
  useEffect(() => {
    if (!run) return;
    const t = setInterval(() => { if (!document.hidden) setAt((n) => (n + 1) % shots.length); }, 5500);
    return () => clearInterval(t);
  }, [run, shots.length]);
  return (
    <div className="tk-window">
      <div className="tk-awning" aria-hidden="true" />
      <div className="tk-pane">
        {shots.map((s, i) => <img key={s.img} src={s.img} alt={i === at ? s.alt : ""} aria-hidden={i !== at} className={i === at ? "on" : undefined} style={{ objectPosition: s.pos }} loading={i === 0 ? "eager" : "lazy"} />)}
      </div>
      <div className="tk-ledge">
        <div role="group" aria-label="Photos">{shots.map((s, i) => <button key={s.img} type="button" aria-label={`Photo ${i + 1}: ${s.alt}`} aria-pressed={i === at} onClick={() => { setAt(i); setRun(false); }} />)}</div>
        <button type="button" className="tk-run" aria-label={run ? "Pause the photos" : "Play the photos"} onClick={() => setRun(!run)}>{run ? <Pause size={18} weight="fill" /> : <Play size={18} weight="fill" />}</button>
      </div>
    </div>
  );
}
