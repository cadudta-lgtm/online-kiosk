import "./Reviews.css";

/** 5 estrelas preenchidas até a nota (4,3 → 4 estrelas e um terço), como na Amazon. */
export function StarMeter({ value, size = 16, label = true }: { value: number; size?: number; label?: boolean }) {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  return (
    <span
      className="star-meter"
      style={{ "--pct": `${pct}%`, fontSize: size } as React.CSSProperties}
      role={label ? "img" : undefined}
      aria-label={label ? `${value.toFixed(1)} out of 5 stars` : undefined}
      aria-hidden={label ? undefined : true}
    />
  );
}

export function Stars({ avg, count }: { avg: number; count?: number }) {
  return (
    <span className="stars-line">
      <StarMeter value={avg} />
      <strong>{avg.toFixed(1)}</strong>
      {count !== undefined && <span className="muted">({count} {count === 1 ? "review" : "reviews"})</span>}
    </span>
  );
}

export function VerifiedBadge() {
  return <span className="verified">✓ Verified seller</span>;
}
