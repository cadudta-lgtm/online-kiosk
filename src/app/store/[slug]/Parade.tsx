"use client";
// Desfile da capa: as fotos inteiras passam devagar e a luz do palco pega a cor da fantasia que está no centro.
// Dá para arrastar, rolar ou parar. Com "menos movimento" ligado no aparelho, o desfile fica parado.
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "@phosphor-icons/react";
import type { Troupe } from "@/lib/troupes";

export function Parade({ parade }: Pick<Troupe, "parade">) {
  const strip = useRef<HTMLDivElement>(null);
  const [going, setGoing] = useState(false);
  const hold = useRef(false);

  useEffect(() => { setGoing(!matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);

  // Luz do palco: cor da foto mais perto do centro.
  useEffect(() => {
    const el = strip.current!;
    const root = el.closest<HTMLElement>(".pd-hero")!;
    const light = () => {
      const mid = el.scrollLeft + el.clientWidth / 2;
      let best = Infinity, color = "";
      for (const f of el.querySelectorAll<HTMLElement>("figure")) {
        const d = Math.abs(f.offsetLeft + f.offsetWidth / 2 - mid);
        if (d < best) { best = d; color = f.dataset.light!; }
      }
      root.style.setProperty("--light", color);
      // As fotos aparecem duas vezes: ao passar da metade, volta sem ninguém perceber.
      const figs = el.querySelectorAll<HTMLElement>("figure"), half = figs[figs.length / 2].offsetLeft - figs[0].offsetLeft;
      if (el.scrollLeft >= half) el.scrollLeft -= half;
    };
    light();
    el.addEventListener("scroll", light, { passive: true });
    return () => el.removeEventListener("scroll", light);
  }, []);

  useEffect(() => {
    if (!going) return;
    const el = strip.current!;
    let raf = 0, last = 0, x = el.scrollLeft, seen = true;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    io.observe(el);
    const step = (t: number) => {
      const dt = Math.min(50, t - (last || t));
      last = t;
      if (hold.current || !seen) x = el.scrollLeft;
      else {
        if (Math.abs(el.scrollLeft - x) > 2) x = el.scrollLeft;
        x += dt * 0.034;
        el.scrollLeft = x;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [going]);

  // Arrastar com o mouse (no toque, a rolagem do próprio aparelho já faz isso).
  const drag = useRef<{ x: number; left: number } | null>(null);
  return (
    <div className="pd-parade">
      <div
        ref={strip} className="pd-strip" tabIndex={0} role="region" aria-label="Photos of the group. Scroll sideways to see more."
        onPointerEnter={() => { hold.current = true; }}
        onPointerLeave={() => { hold.current = false; drag.current = null; }}
        onFocus={() => { hold.current = true; }} onBlur={() => { hold.current = false; }}
        onPointerDown={(e) => { hold.current = true; if (e.pointerType === "mouse") { drag.current = { x: e.clientX, left: strip.current!.scrollLeft }; e.preventDefault(); } }}
        onPointerMove={(e) => { if (drag.current) strip.current!.scrollLeft = drag.current.left - (e.clientX - drag.current.x); }}
        onPointerUp={() => { drag.current = null; }}
      >
        {[0, 1].map((k) => parade.map(({ photo, light }, i) => (
          <figure key={`${k}-${i}`} data-light={light} aria-hidden={k === 1}>
            <img src={photo.img} alt={k ? "" : photo.alt} width={photo.w} height={photo.h} draggable={false} loading={k || i > 4 ? "lazy" : "eager"} style={{ aspectRatio: `${photo.w} / ${photo.h}` }} />
          </figure>
        )))}
      </div>
      <button type="button" className="pd-pause" onClick={() => setGoing((g) => !g)}>{going ? <Pause size={16} weight="fill" /> : <Play size={16} weight="fill" />}{going ? "Pause" : "Play"}</button>
    </div>
  );
}
