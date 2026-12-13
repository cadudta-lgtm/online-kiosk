import { stars } from "@/lib/format";

export function Stars({ avg, count }: { avg: number; count?: number }) {
  return (
    <span className="stars-line">
      <span className="stars" aria-label={`${avg.toFixed(1)} de 5 estrelas`}>{stars(avg)}</span>
      <strong>{avg.toFixed(1).replace(".", ",")}</strong>
      {count !== undefined && <span className="muted">({count} avaliações)</span>}
    </span>
  );
}

export function VerifiedBadge() {
  return <span className="verified">✓ Vendedor verificado</span>;
}
