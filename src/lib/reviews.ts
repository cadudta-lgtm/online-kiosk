// Avaliações no estilo Amazon. Regras (Fair Trading Act 1986, NZ):
//  - só quem fechou negócio com recibo confirmado pelos dois lados avalia (selo "Verified deal");
//  - o Kiosk nunca paga, compra ou troca avaliações, e não esconde avaliações por serem negativas;
//  - o admin só remove avaliação que quebra as regras (falsa, ofensiva, dados pessoais, spam).
import type { Prisma } from "@prisma/client";
import { db } from "./db";

export const MAX_REVIEW_PHOTOS = 5;
export const REVIEW_TITLE_MAX = 120;
export const REVIEW_TEXT_MAX = 4000;
export const REPLY_MAX = 1500;

/** Motivos de denúncia. "Negative" não é motivo: avaliação negativa honesta fica no ar. */
export const REPORT_REASONS = [
  ["FAKE", "It's fake, paid for, or not about a real deal"],
  ["OFFENSIVE", "It's abusive, threatening or offensive"],
  ["PERSONAL", "It shares personal information"],
  ["SPAM", "It's spam, an ad, or links to another site"],
  ["WRONG", "It's about a different seller or item"],
  ["OTHER", "Something else"],
] as const;
export const reasonLabel = (r: string) => REPORT_REASONS.find(([k]) => k === r)?.[1] ?? r;

/** Avaliações públicas que um vendedor recebeu de compradores. */
export const sellerReviewsWhere = (sellerId: string): Prisma.ReviewWhereInput => ({ targetId: sellerId, forSeller: true, removedAt: null });

export type ReviewSummary = {
  avg: number;
  count: number;
  /** quantidade por estrela: índice 0 = 1★ … índice 4 = 5★ */
  byStars: number[];
  withPhotos: number;
  photos: { reviewId: string; url: string }[];
};

export async function reviewSummary(sellerId: string): Promise<ReviewSummary> {
  const where = sellerReviewsWhere(sellerId);
  const [groups, withPhotos, photoRows] = await Promise.all([
    db.review.groupBy({ by: ["rating"], where, _count: true }),
    db.review.count({ where: { ...where, NOT: { photos: { isEmpty: true } } } }),
    db.review.findMany({ where: { ...where, NOT: { photos: { isEmpty: true } } }, select: { id: true, photos: true }, orderBy: { createdAt: "desc" }, take: 8 }),
  ]);
  const byStars = [1, 2, 3, 4, 5].map((n) => groups.find((g) => g.rating === n)?._count ?? 0);
  const count = byStars.reduce((a, b) => a + b, 0);
  const avg = count ? byStars.reduce((a, c, i) => a + c * (i + 1), 0) / count : 0;
  const photos = photoRows.flatMap((r) => r.photos.map((url) => ({ reviewId: r.id, url }))).slice(0, 8);
  return { avg, count, byStars, withPhotos, photos };
}

export type ReviewFilter = { stars?: number; media?: boolean; sort: "top" | "recent"; take: number };

/** Lê os filtros da URL (?rstars=4&rmedia=1&rsort=recent&rmore=2). */
export function parseReviewFilter(sp: Record<string, string | string[] | undefined>, pageSize: number): ReviewFilter {
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : (sp[k] as string | undefined));
  const stars = Number(one("rstars"));
  const more = Math.min(20, Math.max(0, Number(one("rmore")) || 0));
  return {
    stars: Number.isInteger(stars) && stars >= 1 && stars <= 5 ? stars : undefined,
    media: one("rmedia") === "1",
    sort: one("rsort") === "recent" ? "recent" : "top",
    take: pageSize * (more + 1),
  };
}

export async function findReviews(sellerId: string, f: ReviewFilter, me?: string | null) {
  const where: Prisma.ReviewWhereInput = {
    ...sellerReviewsWhere(sellerId),
    ...(f.stars ? { rating: f.stars } : {}),
    ...(f.media ? { NOT: { photos: { isEmpty: true } } } : {}),
  };
  // "Top reviews": as mais úteis primeiro, depois as mais recentes. Não favorece notas altas.
  const orderBy: Prisma.ReviewOrderByWithRelationInput[] =
    f.sort === "recent" ? [{ createdAt: "desc" }] : [{ helpfulCount: "desc" }, { createdAt: "desc" }];
  const [rows, total] = await Promise.all([
    db.review.findMany({
      where,
      orderBy,
      take: f.take,
      include: {
        author: { select: { name: true, city: true } },
        ad: { select: { id: true, title: true } },
        deal: { select: { code: true } },
        target: { select: { name: true, store: { select: { name: true } } } },
        // só o voto/denúncia da própria pessoa (para mostrar "Helpful ✓" e "Reported")
        votes: { where: { userId: me ?? "-" }, select: { userId: true } },
        reports: { where: { reporterId: me ?? "-" }, select: { id: true } },
      },
    }),
    db.review.count({ where }),
  ]);
  return { rows, total };
}

/** "Ben Taylor" → "Ben T." (privacidade de quem avalia). */
export function shortName(name: string) {
  const [first, ...rest] = name.trim().split(/\s+/);
  const last = rest.pop();
  return last ? `${first} ${last[0].toUpperCase()}.` : first;
}
