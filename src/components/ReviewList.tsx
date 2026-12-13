import { db } from "@/lib/db";
import { stars } from "@/lib/format";

/** Avaliações recebidas por um vendedor. Cada uma vem de um negócio com recibo confirmado. */
export async function ReviewList({ targetId, take = 10 }: { targetId: string; take?: number }) {
  const reviews = await db.review.findMany({
    where: { targetId },
    include: { author: { select: { name: true } }, deal: { select: { code: true } }, ad: { select: { title: true } } },
    orderBy: { createdAt: "desc" },
    take,
  });
  if (reviews.length === 0) return <p className="muted">No reviews yet. Only buyers with a confirmed receipt can leave a review.</p>;
  return (
    <div className="reviews">
      {reviews.map((r) => (
        <div key={r.id} className="review">
          <div className="row-between"><strong>{r.author.name}</strong><small className="muted">{r.createdAt.toLocaleDateString("en-NZ")}</small></div>
          <span className="stars" aria-label={`${r.rating} out of 5 stars`}>{stars(r.rating)}</span>
          {r.comment && <p>{r.comment}</p>}
          <small className="ok-text">Confirmed deal · {r.ad.title} · receipt {r.deal.code}</small>
        </div>
      ))}
    </div>
  );
}
