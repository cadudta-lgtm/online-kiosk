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
  if (reviews.length === 0) return <p className="muted">Ainda sem avaliações. Só quem fecha negócio com recibo confirmado pode avaliar.</p>;
  return (
    <div className="reviews">
      {reviews.map((r) => (
        <div key={r.id} className="review">
          <div className="row-between"><strong>{r.author.name}</strong><small className="muted">{r.createdAt.toLocaleDateString("pt-BR")}</small></div>
          <span className="stars" aria-label={`${r.rating} de 5 estrelas`}>{stars(r.rating)}</span>
          {r.comment && <p>{r.comment}</p>}
          <small className="ok-text">Negócio confirmado · {r.ad.title} · recibo {r.deal.code}</small>
        </div>
      ))}
    </div>
  );
}
