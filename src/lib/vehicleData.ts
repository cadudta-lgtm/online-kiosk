import { db } from "./db";
import { priceGuide } from "./vehicles";

/**
 * Selo de preço estilo Webmotors: compara o preço com carros parecidos anunciados no Kiosk
 * (mesma marca e modelo, ano ±2). Só aparece com 3 ou mais carros para comparar.
 */
export async function priceGuides(items: { adId: string; make: string; model: string; year: number; priceCents: number }[]) {
  const out = new Map<string, ReturnType<typeof priceGuide>>();
  if (items.length === 0) return out;
  const pairs = [...new Map(items.map((i) => [`${i.make}|${i.model}`.toLowerCase(), i])).values()];
  const pool = await db.vehicle.findMany({
    where: { ad: { status: "ACTIVE" }, OR: pairs.map((p) => ({ make: { equals: p.make, mode: "insensitive" as const }, model: { equals: p.model, mode: "insensitive" as const } })) },
    select: { adId: true, make: true, model: true, year: true, ad: { select: { priceCents: true } } },
    take: 5000,
  });
  for (const i of items) {
    const similar = pool
      .filter((p) => p.adId !== i.adId && p.make.toLowerCase() === i.make.toLowerCase() && p.model.toLowerCase() === i.model.toLowerCase() && Math.abs(p.year - i.year) <= 2)
      .map((p) => p.ad.priceCents);
    out.set(i.adId, priceGuide(i.priceCents, similar));
  }
  return out;
}
