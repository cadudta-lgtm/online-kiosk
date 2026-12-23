// Varal de luzes de feira noturna: três fios, com as lâmpadas presas na curva de cada um.
const SWAGS = 3, BULBS = 8;
const sag = (t: number) => 4 * t * (1 - t); // 0 nas pontas do fio, 1 no meio
const pct = (v: number) => `${Math.round(v * 1000) / 10}%`;

export function TrailerLights() {
  const wire = Array.from({ length: SWAGS }, (_, i) => { const x = (i * 1200) / SWAGS, w = 1200 / SWAGS; return `M${x} 4Q${x + w / 2} 128 ${x + w} 4`; }).join("");
  return (
    <div className="tk-lights" aria-hidden="true">
      <svg viewBox="0 0 1200 100" preserveAspectRatio="none"><path d={wire} /></svg>
      {Array.from({ length: SWAGS * BULBS }, (_, n) => {
        const t = ((n % BULBS) + 0.5) / BULBS;
        return <i key={n} style={{ left: pct((Math.floor(n / BULBS) + t) / SWAGS), top: pct(0.04 + sag(t) * 0.62), animationDelay: `-${(((n * 7) % 11) + 1) / 2}s` }} />;
      })}
    </div>
  );
}
