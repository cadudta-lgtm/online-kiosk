import Link from "next/link";
import { formatPrice } from "@/lib/format";

export type CardAd = {
  id: string; kind?: "PRODUCT" | "SERVICE"; title: string; priceCents: number; city: string; images: string[];
  seller?: { store: { slug: string } | null };
};

/** Serviços levam direto para a loja personalizada do prestador; produtos, para a página do anúncio. */
export function adHref(ad: CardAd) {
  if (ad.kind === "SERVICE" && ad.seller?.store) return `/store/${ad.seller.store.slug}`;
  return `/listing/${ad.id}`;
}

export function AdCard({ ad }: { ad: CardAd }) {
  return (
    <Link href={adHref(ad)} className="card">
      <div className="card-img">
        {ad.images[0] ? <img src={ad.images[0]} alt="" /> : <span>No photo</span>}
        {ad.kind === "SERVICE" && <span className="tag">Service</span>}
        <span className="price-tag"><span className="price-tag-hole" aria-hidden="true" />{formatPrice(ad.priceCents)}</span>
      </div>
      <div className="card-body">
        <span className="card-title">{ad.title}</span>
        <small className="card-city">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
          {ad.city}
        </small>
      </div>
    </Link>
  );
}

export function AdGrid({ ads, className = "grid" }: { ads: CardAd[]; className?: string }) {
  if (ads.length === 0) return <p className="muted">No listings found.</p>;
  return <div className={className}>{ads.map((ad) => <AdCard key={ad.id} ad={ad} />)}</div>;
}

/** Use em findMany para trazer o slug da loja junto com o anúncio. */
export const withStore = { seller: { select: { store: { select: { slug: true } } } } } as const;
