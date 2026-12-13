import { stars } from "@/lib/format";

export function Stars({ avg, count }: { avg: number; count?: number }) {
  return (
    <span className="stars-line">
      <span className="stars" aria-label={`${avg.toFixed(1)} out of 5 stars`}>{stars(avg)}</span>
      <strong>{avg.toFixed(1)}</strong>
      {count !== undefined && <span className="muted">({count} {count === 1 ? "review" : "reviews"})</span>}
    </span>
  );
}

export function VerifiedBadge() {
  return <span className="verified">✓ Verified seller</span>;
}
