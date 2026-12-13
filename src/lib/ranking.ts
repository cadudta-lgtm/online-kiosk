import { db } from "./db";

export type SellerMetrics = { avg: number; reviews: number; deals: number; recommend: number };

/** Nota média, nº de avaliações, negócios confirmados e % que recomendam (nota ≥ 4), por vendedor. */
export async function sellerMetrics(userIds: string[]): Promise<Map<string, SellerMetrics>> {
  const out = new Map<string, SellerMetrics>();
  if (userIds.length === 0) return out;
  const [ratings, positives, deals] = await Promise.all([
    db.review.groupBy({ by: ["targetId"], where: { targetId: { in: userIds } }, _avg: { rating: true }, _count: true }),
    db.review.groupBy({ by: ["targetId"], where: { targetId: { in: userIds }, rating: { gte: 4 } }, _count: true }),
    db.deal.groupBy({ by: ["sellerId"], where: { sellerId: { in: userIds }, buyerConfirmedAt: { not: null }, sellerConfirmedAt: { not: null } }, _count: true }),
  ]);
  for (const id of userIds) {
    const r = ratings.find((x) => x.targetId === id);
    const p = positives.find((x) => x.targetId === id);
    const d = deals.find((x) => x.sellerId === id);
    const reviews = r?._count ?? 0;
    out.set(id, {
      avg: r?._avg.rating ?? 0,
      reviews,
      deals: d?._count ?? 0,
      recommend: reviews ? Math.round(((p?._count ?? 0) / reviews) * 100) : 0,
    });
  }
  return out;
}

/** Vendedores verificados com nota 5 estrelas (média ≥ 4,8), ordenados por nota e negócios. */
export async function topSellers(segment?: string, take = 8) {
  const rated = await db.review.groupBy({
    by: ["targetId"],
    _avg: { rating: true },
    _count: true,
    having: { rating: { _avg: { gte: 4.8 } } },
  });
  const ids = rated.map((r) => r.targetId);
  const stores = await db.store.findMany({
    where: { userId: { in: ids }, ...(segment ? { segment } : {}), user: { verification: { status: "APPROVED" } } },
  });
  const metrics = await sellerMetrics(stores.map((s) => s.userId));
  return stores
    .map((s) => ({ store: s, m: metrics.get(s.userId)! }))
    .sort((a, b) => b.m.avg - a.m.avg || b.m.deals - a.m.deals || b.m.reviews - a.m.reviews)
    .slice(0, take);
}
