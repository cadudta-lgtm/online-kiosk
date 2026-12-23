"use client";
// Vidro da capa: a foto começa embaçada e um rodo limpa em passadas. Depois dá para embaçar de novo e limpar com o dedo ou o mouse.
// Com "menos movimento" ligado, a foto já aparece limpa e o botão continua funcionando.
import { useCallback, useEffect, useRef, useState } from "react";
import type { Cleaner } from "@/lib/cleaners";

type Pane = Cleaner["window"]["wide"];
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

export function WipeGlass({ wide, tall }: Cleaner["window"]) {
  const box = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), blade = useRef<HTMLSpanElement>(null);
  const raf = useRef(0), last = useRef<[number, number] | null>(null), cells = useRef(new Set<number>());
  const [mode, setMode] = useState<"start" | "auto" | "clear" | "hand">("start");

  const pane = (): Pane => (matchMedia("(max-width: 700px)").matches ? tall : wide);

  /** Desenha o vapor por cima da foto: a mesma imagem embaçada, um véu claro e gotinhas. */
  const fog = useCallback((then: () => void) => {
    const c = cv.current!, b = box.current!, im = new Image();
    im.onload = () => {
      const d = Math.min(2, devicePixelRatio || 1), w = b.clientWidth, h = b.clientHeight, g = c.getContext("2d")!;
      c.width = w * d; c.height = h * d;
      g.setTransform(d, 0, 0, d, 0, 0);
      g.drawImage(im, 0, 0, w, h);
      g.fillStyle = "rgba(233,243,244,.5)"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < (w * h) / 900; i++) {
        g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 0.5 + Math.random() * 1.7, 0, 7);
        g.fillStyle = `rgba(255,255,255,${0.2 + Math.random() * 0.4})`; g.fill();
      }
      g.globalCompositeOperation = "destination-out";
      g.fillStyle = "#000"; // opaco: cada passada tira o vapor por completo
      c.style.opacity = "1";
      cells.current.clear();
      then();
    };
    im.onerror = () => setMode("clear");
    im.src = pane().steam;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pull = useCallback(() => {
    const c = cv.current!, b = box.current!, el = blade.current!, w = b.clientWidth, h = b.clientHeight, g = c.getContext("2d")!;
    const n = w > 700 ? 4 : 2, bw = w / n, each = 720, gap = 130;
    let t0 = 0; const done = Array(n).fill(0);
    const step = (t: number) => {
      t0 ||= t;
      const k = Math.min(n - 1, Math.floor((t - t0) / (each + gap)));
      for (let i = 0; i <= k; i++) {
        const y = ease(Math.min(1, Math.max(0, (t - t0 - i * (each + gap)) / each))) * (h + 30);
        if (y > done[i]) { g.fillRect(i * bw - 1, done[i] - 2, bw + 2, y - done[i] + 2); done[i] = y; }
        if (i === k) el.style.transform = `translate(${i * bw}px, ${y - 12}px)`;
      }
      if (done[n - 1] < h + 30) raf.current = requestAnimationFrame(step); else setMode("clear");
    };
    el.style.width = `${bw}px`;
    raf.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setMode("clear"); return; }
    let on = true, wait = 0;
    fog(() => { if (!on) return; setMode("auto"); wait = window.setTimeout(pull, 650); });
    return () => { on = false; clearTimeout(wait); cancelAnimationFrame(raf.current); };
  }, [fog, pull]);

  // Girar o celular ou mudar a janela: o vapor não acompanha o tamanho novo, então a foto fica limpa.
  useEffect(() => {
    let w = innerWidth;
    const on = () => { if (innerWidth !== w) { w = innerWidth; cancelAnimationFrame(raf.current); setMode("clear"); } };
    addEventListener("resize", on);
    return () => removeEventListener("resize", on);
  }, []);

  const rub = (e: React.PointerEvent) => {
    if (mode !== "hand" || (e.pointerType === "mouse" && !e.buttons)) { last.current = null; return; }
    const r = cv.current!.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, g = cv.current!.getContext("2d")!;
    const size = Math.max(84, r.width / 9), [px, py] = last.current ?? [x, y];
    g.lineWidth = size; g.lineCap = "round"; g.lineJoin = "round";
    g.beginPath(); g.moveTo(px, py); g.lineTo(x + 0.1, y); g.stroke();
    last.current = [x, y];
    const reach = size / 2 / r.height + 0.04;
    for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) {
      const cx = ((i + 0.5) / 12) * r.width, cy = ((j + 0.5) / 8) * r.height;
      if (Math.hypot(cx - x, cy - y) < reach * r.height) cells.current.add(i * 8 + j);
    }
    if (cells.current.size > 70) { cv.current!.style.opacity = "0"; setTimeout(() => setMode("clear"), 500); }
  };

  return (
    <div className="gs-pane">
      <div ref={box} className={`gs-glass gs-${mode}`}>
        <picture>
          <source media="(max-width: 700px)" srcSet={tall.img} width={tall.w} height={tall.h} />
          <img src={wide.img} alt={wide.alt} width={wide.w} height={wide.h} fetchPriority="high" />
        </picture>
        {mode === "start" && (
          <picture className="gs-steam" aria-hidden="true">
            <source media="(max-width: 700px)" srcSet={tall.steam} />
            <img src={wide.steam} alt="" />
          </picture>
        )}
        <canvas ref={cv} aria-hidden="true" onPointerDown={(e) => { last.current = null; rub(e); }} onPointerMove={rub} onPointerUp={() => { last.current = null; }} onPointerLeave={() => { last.current = null; }} />
        <span ref={blade} className="gs-blade" aria-hidden="true" />
      </div>
      <button type="button" className="gs-again" disabled={mode === "auto" || mode === "start"} onClick={() => (mode === "hand" ? setMode("clear") : fog(() => setMode("hand")))}>
        {mode === "hand" ? "Clear it for me" : "Wipe it yourself"}
      </button>
    </div>
  );
}
