// Ferramentas para vender mais: impulsionar anúncio, oferta relâmpago, cupom e indicação.
// Por enquanto tudo é grátis; os limites evitam abuso.

export const BOOST_DAYS = 7;
export const MAX_ACTIVE_BOOSTS = 3;
export const DEAL_HOURS = [24, 48, 72] as const;
export const NEW_DAYS = 3;
export const AMBASSADOR_INVITES = 3;

type Promo = { boostedUntil?: Date | null; dealPriceCents?: number | null; dealEndsAt?: Date | null; priceCents: number; createdAt?: Date };

export const isBoosted = (ad: Promo, now = new Date()) => !!ad.boostedUntil && ad.boostedUntil > now;

/** Oferta relâmpago ativa: preço com desconto ainda válido. */
export function activeDeal(ad: Promo, now = new Date()) {
  if (!ad.dealPriceCents || !ad.dealEndsAt || ad.dealEndsAt <= now || ad.dealPriceCents >= ad.priceCents) return null;
  return { priceCents: ad.dealPriceCents, endsAt: ad.dealEndsAt, percent: Math.round((1 - ad.dealPriceCents / ad.priceCents) * 100) };
}

export const isNew = (ad: Promo, now = new Date()) => !!ad.createdAt && now.getTime() - ad.createdAt.getTime() < NEW_DAYS * 864e5;

/** Impulsionados ainda válidos sobem para o topo, mantendo a ordem do resto (os vencidos voltam ao normal). */
export function sortPromoted<T extends Promo>(ads: T[], now = new Date()) {
  return [...ads].sort((a, b) => Number(isBoosted(b, now)) - Number(isBoosted(a, now)));
}

export function newReferralCode() {
  const abc = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () => abc[Math.floor(Math.random() * abc.length)]).join("");
}
