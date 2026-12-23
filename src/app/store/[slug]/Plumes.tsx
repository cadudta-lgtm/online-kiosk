// Leque de plumas: uma pluma por dançarina, nas cores escolhidas.
import { HUES, type Hue } from "@/lib/troupes";

const LEAF = "M0 0C-5 -34 -23 -66 -22 -104C-21 -134 -8 -150 4 -154C14 -149 24 -132 22 -104C20 -66 5 -34 0 0Z";
const BARBS = Array.from({ length: 9 }, (_, i) => { const y = -34 - i * 12, w = Math.round(7 + Math.sin((i + 1) / 3.2) * 13); return `M0 ${y}q${-w / 2} -5 ${-w} -14M0 ${y}q${w / 2} -5 ${w} -14`; }).join("");

export function Plumes({ count, hues }: { count: number; hues: Hue[] }) {
  const span = Math.min(156, count * 24 - 24), use = hues.length ? hues : (["gold"] as Hue[]);
  const list = Array.from({ length: count }, (_, i) => {
    const a = count === 1 ? 0 : -span / 2 + (span * i) / (count - 1);
    return { i, a: Math.round(a * 10) / 10, s: Math.round(1080 - Math.abs(a) * 3) / 1000, hue: use[i % use.length] };
  }).sort((x, y) => Math.abs(y.a) - Math.abs(x.a));
  return (
    <svg className="pd-plumes" viewBox="-190 -178 380 196" role="img" aria-label={`${count} ${count === 1 ? "dancer" : "dancers"}`}>
      <defs>{use.map((h) => <linearGradient key={h} id={`pl-${h}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={HUES[h][0]} /><stop offset="1" stopColor={HUES[h][1]} /></linearGradient>)}</defs>
      {list.map((p) => (
        <g key={p.i} className="pd-plume" style={{ transform: `rotate(${p.a}deg) scale(${p.s})` }}>
          <path d={LEAF} fill={`url(#pl-${p.hue})`} />
          <path d={BARBS} fill="none" stroke="#002141" strokeOpacity=".28" strokeWidth="1.4" />
          <path d="M0 0C-1 -50 1 -100 3 -146" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="1.6" />
        </g>
      ))}
    </svg>
  );
}
