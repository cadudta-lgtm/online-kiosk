"use client";
// Fagulhas que sobem da brasa por cima da foto de fundo. Só desenha enquanto está na tela, e nunca para quem pede menos movimento.
import { useEffect, useRef } from "react";

export function Sparks({ count = 34 }: { count?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current, g = el?.getContext("2d");
    if (!el || !g || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const born = () => ({ x: Math.random(), y: 1 + Math.random() * 0.2, r: 0.8 + Math.random() * 1.7, v: 0.05 + Math.random() * 0.11, sway: Math.random() * 6.3, end: 0.1 + Math.random() * 0.6 });
    const list = Array.from({ length: count }, () => ({ ...born(), y: Math.random() }));
    let frame = 0, last = 0;
    const size = () => { el.width = el.clientWidth; el.height = el.clientHeight; };
    const draw = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      g.clearRect(0, 0, el.width, el.height);
      g.globalCompositeOperation = "lighter";
      list.forEach((p, i) => {
        p.y -= p.v * dt;
        if (p.y < p.end) list[i] = born();
        const x = (p.x + Math.sin(t / 900 + p.sway) * 0.012) * el.width, y = p.y * el.height;
        g.globalAlpha = Math.max(0, Math.min(1, (p.y - p.end) * 3)) * (0.7 + Math.sin(t / 90 + p.sway) * 0.3);
        g.fillStyle = "#ff7a1a";
        g.beginPath(); g.arc(x, y, p.r * 2.4, 0, 6.3); g.globalAlpha *= 0.35; g.fill();
        g.globalAlpha /= 0.35; g.fillStyle = "#ffd98a";
        g.beginPath(); g.arc(x, y, p.r, 0, 6.3); g.fill();
      });
      frame = requestAnimationFrame(draw);
    };
    const seen = new IntersectionObserver(([e]) => { cancelAnimationFrame(frame); if (e.isIntersecting) { size(); last = performance.now(); frame = requestAnimationFrame(draw); } });
    seen.observe(el);
    window.addEventListener("resize", size);
    return () => { seen.disconnect(); cancelAnimationFrame(frame); window.removeEventListener("resize", size); };
  }, [count]);
  return <canvas ref={ref} className="mu-sparks" />;
}
