import Link from "next/link";
import { formatPrice } from "@/lib/format";

export type CardAd = {
  id: string; kind?: "PRODUCT" | "SERVICE"; title: string; priceCents: number; city: string; images: string[];
  seller?: { store: { slug: string } | null };
};

/** Serviços levam direto para a loja personalizada do prestador; produtos, para a página do anúncio. */
export function adHref(ad: CardAd) {
  if (ad.kind === "SERVICE" && ad.seller?.store) return `/loja/${ad.seller.store.slug}`;
  return `/anuncio/${ad.id}`;
}

export function AdCard({ ad }: { ad: CardAd }) {
  return (
    <Link href={adHref(ad)} className="card">
      <div className="card-img">
        {ad.images[0] ? <img src={ad.images[0]} alt="" /> : <span>Sem foto</span>}
        {ad.kind === "SERVICE" && <span className="tag">Serviço</span>}
      </div>
      <div className="card-body">
        <span>{ad.title}</span>
        <strong>{formatPrice(ad.priceCents)}</strong>
        <small>{ad.city}</small>
      </div>
    </Link>
  );
}

export function AdGrid({ ads }: { ads: CardAd[] }) {
  if (ads.length === 0) return <p className="muted">Nenhum anúncio encontrado.</p>;
  return <div className="grid">{ads.map((ad) => <AdCard key={ad.id} ad={ad} />)}</div>;
}

/** Use em findMany para trazer o slug da loja junto com o anúncio. */
export const withStore = { seller: { select: { store: { select: { slug: true } } } } } as const;
