"use client";
// Setas para rolar uma fileira de cartões no computador. No toque, a pessoa arrasta com o dedo e elas somem (glow.css).

export function RowArrows({ target }: { target: string }) {
  const go = (dir: 1 | -1) => {
    const row = document.getElementById(target);
    if (!row) return;
    const end = row.scrollWidth - row.clientWidth;
    // Na ponta, a seta volta para o outro lado.
    const left = dir > 0 && row.scrollLeft >= end - 4 ? 0 : dir < 0 && row.scrollLeft <= 4 ? end : row.scrollLeft + dir * row.clientWidth;
    row.scrollTo({ left, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <div className="gl-arrows">
      <button type="button" aria-label="Previous photos" onClick={() => go(-1)}>‹</button>
      <button type="button" aria-label="Next photos" onClick={() => go(1)}>›</button>
    </div>
  );
}
