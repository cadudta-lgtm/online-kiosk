"use client";
// O fundo da página inteira: palmeiras no fim de tarde. Conforme a pessoa rola, o laranja vira noite violeta, e volta a clarear quando o trailer chega na seção de eventos.
import { useEffect, useRef } from "react";
import type { Trailer } from "@/lib/trailer";

export function TrailerSky({ sky }: { sky: Trailer["sky"] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const paint = () => {
      frame = 0;
      const step = (v: number) => Math.min(1, Math.max(0, v));
      const dusk = step((scrollY / innerHeight - 0.12) * 1.7);
      const events = document.getElementById("events"); // não existe na página de preços, que fica na noite
      const dawn = events ? step(1.15 - events.getBoundingClientRect().top / innerHeight) : 0;
      ref.current?.style.setProperty("--late", ((events ? dusk : 1) * (1 - dawn)).toFixed(3));
      ref.current?.style.setProperty("--dawn", dawn.toFixed(3));
    };
    const ask = () => { frame ||= requestAnimationFrame(paint); };
    paint();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => { removeEventListener("scroll", ask); removeEventListener("resize", ask); cancelAnimationFrame(frame); };
  }, []);
  return (
    <div className="tk-sky" aria-hidden="true" ref={ref}>
      <picture><source media="(max-aspect-ratio: 1/1)" srcSet={sky.tall} /><img src={sky.wide} alt="" fetchPriority="high" /></picture>
      <img className="tk-late" src={sky.late} alt="" />
      <i />
    </div>
  );
}
