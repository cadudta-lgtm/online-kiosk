"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";

/** Galeria grande do anúncio de veículo: foto principal + 4 miniaturas e tela cheia com setas. */
export function VehicleGallery({ images, title }: { images: string[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const n = images.length;
  const go = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + n) % n)), [n]);
  useEffect(() => {
    if (open === null) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); };
    document.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [open, go]);
  if (n === 0) return null;
  return (
    <div className="vgal">
      <button type="button" className="vgal-main" onClick={() => setOpen(0)} aria-label={`Open photo 1 of ${n}`}>
        <img src={images[0]} alt={`${title}, photo 1 of ${n}`} />
      </button>
      <div className="vgal-side">
        {images.slice(1, 5).map((src, i) => (
          <button type="button" key={src + i} onClick={() => setOpen(i + 1)} aria-label={`Open photo ${i + 2} of ${n}`}>
            <img src={src} alt="" loading="lazy" />
            {i === 3 && n > 5 && <span className="vgal-more">+{n - 5}</span>}
          </button>
        ))}
      </div>
      <button type="button" className="vgal-all" onClick={() => setOpen(0)}><Images size={16} aria-hidden="true" /> See all {n} photos</button>
      {open !== null && (
        <div className="vgal-box" role="dialog" aria-modal="true" aria-label={`Photo ${open + 1} of ${n}`} onClick={() => setOpen(null)}>
          <button type="button" className="vgal-x" aria-label="Close" onClick={() => setOpen(null)}><X size={26} /></button>
          <button type="button" className="vgal-nav prev" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); go(-1); }}><ChevronLeft size={34} /></button>
          <img src={images[open]} alt={`${title}, photo ${open + 1} of ${n}`} onClick={(e) => e.stopPropagation()} />
          <button type="button" className="vgal-nav next" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); go(1); }}><ChevronRight size={34} /></button>
          <span className="vgal-count">{open + 1} / {n}</span>
        </div>
      )}
    </div>
  );
}
