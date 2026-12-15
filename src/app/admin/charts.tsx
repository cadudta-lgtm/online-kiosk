// Gráficos simples em SVG (sem biblioteca). Uma série, uma cor; passe o mouse para ver o número de cada dia.

const dayLabel = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-NZ", { day: "numeric", month: "short", timeZone: "UTC" });

/** Mini gráfico de linha para os cards. */
export function Sparkline({ values, days, label }: { values: number[]; days: string[]; label: string }) {
  if (values.length < 2) return null;
  const w = 160, h = 36, max = Math.max(1, ...values);
  const x = (i: number) => (i / (values.length - 1)) * (w - 4) + 2;
  const y = (v: number) => h - 3 - (v / max) * (h - 8);
  const d = values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
  const step = (w - 4) / (values.length - 1);
  return (
    <svg className="adm-spark" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" role="img" aria-label={`${label}: daily trend`}>
      <path d={`${d}L${x(values.length - 1)},${h}L${x(0)},${h}Z`} className="adm-spark-area" />
      <path d={d} className="adm-spark-line" vectorEffect="non-scaling-stroke" />
      {values.map((v, i) => (
        <rect key={i} x={x(i) - step / 2} y={0} width={step} height={h} fill="transparent"><title>{`${dayLabel(days[i])}: ${v.toLocaleString("en-NZ")}`}</title></rect>
      ))}
    </svg>
  );
}

/** Gráfico de colunas por dia (topo do painel). */
export function DailyBars({ values, days, label }: { values: number[]; days: string[]; label: string }) {
  const w = 1000, h = 180, pad = 26, max = Math.max(1, ...values);
  const bw = (w - pad) / values.length;
  const gap = Math.min(4, bw * 0.25);
  const ticks = [0, Math.round(max / 2), max].filter((v, i, a) => a.indexOf(v) === i);
  const every = Math.ceil(values.length / 8);
  return (
    <svg className="adm-bars" viewBox={`0 0 ${w} ${h + 22}`} role="img" aria-label={`${label} per day`}>
      {ticks.map((t) => {
        const ty = h - (t / max) * (h - 10);
        return <g key={t}><line x1={pad} x2={w} y1={ty} y2={ty} className="adm-gridline" /><text x={pad - 6} y={ty + 4} className="adm-axis" textAnchor="end">{t}</text></g>;
      })}
      {values.map((v, i) => {
        const bh = (v / max) * (h - 10);
        const bx = pad + i * bw + gap / 2;
        return (
          <g key={i}>
            <rect x={bx} y={h - Math.max(bh, v ? 2 : 0)} width={bw - gap} height={Math.max(bh, v ? 2 : 0)} rx={Math.min(4, (bw - gap) / 2)} className="adm-bar" />
            <rect x={pad + i * bw} y={0} width={bw} height={h} fill="transparent"><title>{`${dayLabel(days[i])}: ${v.toLocaleString("en-NZ")}`}</title></rect>
            {i % every === 0 && <text x={bx + (bw - gap) / 2} y={h + 16} className="adm-axis" textAnchor="middle">{dayLabel(days[i])}</text>}
          </g>
        );
      })}
    </svg>
  );
}
