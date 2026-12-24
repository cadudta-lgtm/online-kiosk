// Prévia do cliente dentro do Kiosk (/preview/[token]/kiosk): os anúncios do rascunho entre os dos outros anunciantes.
// Os anúncios do rascunho existem só na memória desta página; nada aqui grava no banco nem aparece no site público.
import type { StoreDraft } from "@prisma/client";
import type { CardAd } from "@/components/AdCard";
import { db } from "./db";
import { readServices } from "./storeDrafts";

export type PreviewAd = CardAd & { category: string; description: string };

/** Categoria de anúncio para os tipos de página que não são categoria (ver PAGE_TYPES). */
const FALLBACK: Record<string, string> = { market: "food", cosmetics: "beauty", academy: "education" };

export async function previewAds(d: StoreDraft, token: string): Promise<PreviewAd[]> {
  const cats = await db.category.findMany({ select: { id: true, slug: true } });
  const segment = d.segment ? (FALLBACK[d.segment] ?? d.segment) : "services";
  return readServices(d.services).map((s, i) => {
    const kind = s.kind ?? "SERVICE";
    return {
      id: `preview-${i + 1}`, kind, title: s.title, description: s.description, priceCents: Math.round(Number(s.price) * 100) || 0,
      city: d.city ?? "New Zealand", images: s.photos, category: cats.find((c) => c.id === s.categoryId || c.slug === s.categoryId)?.slug ?? segment,
      // Igual à loja publicada: serviço abre a página da empresa; produto abre o produto.
      previewHref: kind === "SERVICE" ? `/preview/${token}` : `/preview/${token}?item=${i + 1}#item`,
    };
  });
}

/** Espalha os anúncios do cliente por igual entre os outros, sem mudar a ordem de cada grupo. */
export function blend<T extends CardAd>(others: T[], mine: PreviewAd[]): (T | PreviewAd)[] {
  if (mine.length === 0) return others;
  // O deslocamento menor põe o primeiro anúncio do cliente logo no segundo lugar, visível no celular sem rolar para o lado.
  const at = <X,>(list: X[], shift: number) => list.map((ad, i) => ({ ad, pos: (i + shift) / list.length }));
  return [...at<T | PreviewAd>(others, 0.5), ...at<T | PreviewAd>(mine, 0.25)].sort((a, b) => a.pos - b.pos).map((x) => x.ad);
}
