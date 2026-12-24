import { pricePool } from "./vehicleCatalog";
import { priceGuide } from "./vehicles";

type Item = { id: string; make: string; model: string; year: number; priceCents: number; demo?: boolean };

/**
 * Selo de preço estilo Webmotors: compara o preço com carros parecidos anunciados no Kiosk
 * (mesma marca e modelo, ano ±2). Só aparece com 3 ou mais carros para comparar.
 * Carros de EXEMPLO recebem um selo ilustrativo (para mostrar o layout).
 */
export async function priceGuidesFor(items: Item[]) {
  const out = new Map<string, ReturnType<typeof priceGuide>>();
  if (items.length === 0) return out;
  const pool = await pricePool();
  for (const i of items) {
    const similar = pool
      .filter((p) => p.id !== i.id && p.make.toLowerCase() === i.make.toLowerCase() && p.model.toLowerCase() === i.model.toLowerCase() && Math.abs(p.year - i.year) <= 2)
      .map((p) => p.priceCents);
    let g = priceGuide(i.priceCents, similar);
    if (!g && i.demo) {
      const f = [1.14, 1.06, 1.01, 1.08, 0.97][i.id.length % 5];
      g = priceGuide(i.priceCents, [i.priceCents * f, i.priceCents * f * 0.98, i.priceCents * f * 1.02].map(Math.round));
    }
    out.set(i.id, g);
  }
  return out;
}
