import { db } from "./db";
import { MIN_PHOTOS } from "./categories";
import { activeDeal, isBoosted, MAX_ACTIVE_BOOSTS } from "./promo";

export const GOOD_PHOTOS = 8;
export const GOOD_TITLE = 25;
export const GOOD_DESCRIPTION = 150;

type AdLite = {
  id: string; title: string; description: string; images: string[]; priceCents: number; categoryId: string; status: string;
  views: number; createdAt: Date; boostedUntil: Date | null; dealPriceCents: number | null; dealEndsAt: Date | null;
  _count: { conversations: number; favorites: number };
};

/** Checklist de qualidade de um anúncio: cada item com ok/não ok e um texto curto. */
export function listingChecklist(ad: Pick<AdLite, "title" | "description" | "images">) {
  const items = [
    { ok: ad.images.length >= GOOD_PHOTOS, label: `${GOOD_PHOTOS}+ photos (has ${ad.images.length})` },
    { ok: ad.title.trim().length >= GOOD_TITLE, label: "Detailed title (brand, model, size)" },
    { ok: ad.description.trim().length >= GOOD_DESCRIPTION, label: `Full description (${GOOD_DESCRIPTION}+ characters)` },
    { ok: /\b(pick ?up|deliver|courier|post|shipping)\b/i.test(ad.description), label: "Says how to get it (pickup, delivery or courier)" },
  ];
  return { items, score: items.filter((i) => i.ok).length, total: items.length };
}

export type Tip = { id: string; title: string; text: string; href?: string; cta?: string };

/** Dicas personalizadas, a partir dos dados reais do vendedor (no máximo 6, as mais úteis primeiro). */
export async function sellerTips(userId: string, ads: AdLite[], store: { logoUrl: string | null; description: string | null; couponCode: string | null; slug: string } | null): Promise<Tip[]> {
  const tips: Tip[] = [];
  const live = ads.filter((a) => a.status === "ACTIVE");

  if (ads.length === 0) {
    tips.push({ id: "first", title: "Post your first listing", text: "Sellers who list several items get found more often. Start with the one you most want to sell.", href: "/sell", cta: "Add a listing" });
  }

  // Mensagens esperando resposta há mais de 1 hora.
  const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const waiting = await db.conversation.count({
    where: { sellerId: userId, messages: { some: { readAt: null, senderId: { not: userId }, createdAt: { lt: hourAgo } } } },
  });
  if (waiting > 0) {
    tips.push({ id: "reply", title: `Reply to ${waiting} buyer${waiting > 1 ? "s" : ""}`, text: "Buyers often move on if they don't hear back. Try to answer within an hour.", href: "/messages", cta: "Open messages" });
  }

  const fewPhotos = live.filter((a) => a.images.length < GOOD_PHOTOS);
  if (fewPhotos.length > 0) {
    const a = fewPhotos[0];
    tips.push({
      id: "photos",
      title: fewPhotos.length === 1 ? `Add photos to "${a.title}"` : `${fewPhotos.length} listings could use more photos`,
      text: `"${a.title}" has ${a.images.length} photos. Aim for ${GOOD_PHOTOS} or more: front, back, close-ups, labels and any marks.`,
      href: `/sell/${a.id}/edit`, cta: "Edit listing",
    });
  }

  // Preço bem acima da média da categoria (anúncios ativos de outros vendedores).
  const cats = [...new Set(live.map((a) => a.categoryId))];
  if (cats.length) {
    const avgs = await db.ad.groupBy({ by: ["categoryId"], where: { categoryId: { in: cats }, status: "ACTIVE", sellerId: { not: userId } }, _avg: { priceCents: true }, _count: true });
    const pricey = live.find((a) => {
      const g = avgs.find((x) => x.categoryId === a.categoryId);
      return g && g._count >= 3 && g._avg.priceCents && a.priceCents > g._avg.priceCents * 1.5;
    });
    if (pricey) tips.push({ id: "price", title: `Check the price of "${pricey.title}"`, text: "It's well above similar listings in its category. If it's priced right, explain why in the description (brand, condition, extras).", href: `/sell/${pricey.id}/edit`, cta: "Review price" });
  }

  // Anúncio com visitas mas sem conversas.
  const lookers = live.find((a) => a.views >= 20 && a._count.conversations === 0);
  if (lookers) tips.push({ id: "lookers", title: `"${lookers.title}" gets views but no chats`, text: "People are looking but not asking. A flash deal or a clearer description often gets the first message.", href: `/listing/${lookers.id}`, cta: "Start a flash deal" });

  const boosted = live.filter((a) => isBoosted(a)).length;
  if (live.length > 0 && boosted < MAX_ACTIVE_BOOSTS) {
    const old = [...live].filter((a) => !isBoosted(a)).sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())[0];
    if (old) tips.push({ id: "boost", title: "Boost a listing (free during launch)", text: `Boosted listings show first in search and in Featured picks for 7 days. You can boost ${MAX_ACTIVE_BOOSTS - boosted} more.`, href: `/listing/${old.id}`, cta: "Boost it" });
  }

  if (live.length > 0 && !live.some((a) => activeDeal(a))) {
    tips.push({ id: "flash", title: "Run a flash deal", text: "A short discount (24 to 72 hours) appears on the home page with a countdown. Great for items that have been listed a while.", href: `/listing/${live[0].id}`, cta: "Pick a listing" });
  }

  if (store && (!store.logoUrl || !store.description)) {
    tips.push({ id: "store", title: "Finish your store page", text: `${!store.logoUrl ? "Add a logo" : "Add a short description"} so buyers know who they're dealing with. Complete stores look more trustworthy.`, href: !store.logoUrl ? "/store/branding" : "/store/settings", cta: "Complete store" });
  }
  if (store && !store.couponCode && live.length >= 2) {
    tips.push({ id: "coupon", title: "Create a store coupon", text: "A coupon like SAVE10 encourages buyers to take more than one item from you.", href: "/store/settings", cta: "Create coupon" });
  }
  if (store && live.length > 0) {
    tips.push({ id: "share", title: "Share your store outside Kiosk", text: "Post your store link or QR code on social media, at your shop counter or on flyers. Every visit counts.", href: `/store/${store.slug}/card`, cta: "Get my card & QR" });
  }
  return tips.slice(0, 6);
}

export { MIN_PHOTOS };
