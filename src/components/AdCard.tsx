import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { activeDeal, isBoosted, isNew } from "@/lib/promo";
import { toggleFavorite } from "@/lib/actions";
import { Countdown } from "./Countdown";
import { getI18n } from "@/lib/i18n/server";
import { StarMeter } from "./Stars";
import { sellerRating } from "@/lib/ranking";
import { FramedPhoto } from "./FramedPhoto";

export type CardAd = {
  id: string; sellerId?: string; kind?: "PRODUCT" | "SERVICE"; title: string; priceCents: number; city: string; images: string[];
  createdAt?: Date; boostedUntil?: Date | null; dealPriceCents?: number | null; dealEndsAt?: Date | null;
  seller?: { store: { slug: string } | null };
  previewHref?: string; // só na prévia do cliente: anúncio dele, ainda não publicado
};

/** Serviços levam direto para a loja personalizada do prestador; produtos, para a página do anúncio. */
export function adHref(ad: CardAd) {
  if (ad.previewHref) return ad.previewHref;
  if (ad.kind === "SERVICE" && ad.seller?.store) return `/store/${ad.seller.store.slug}`;
  return `/listing/${ad.id}`;
}

const heart = (filled: boolean) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 20s-7.5-4.6-9.3-9.2C1.4 7.4 3.6 4 7 4c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.4 0 5.6 3.4 4.3 6.8C19.5 15.4 12 20 12 20z" />
  </svg>
);

/** Coração de favoritos (funciona em qualquer página; sem login, leva para entrar). */
export async function SaveButton({ adId, saved, back, big = false }: { adId: string; saved: boolean; back: string; big?: boolean }) {
  const { t } = await getI18n();
  return (
    <form action={toggleFavorite.bind(null, adId, back)} className={big ? "save-form save-big" : "save-form"}>
      <button className={saved ? "save on" : "save"} aria-pressed={saved} aria-label={saved ? t("card.unsave") : t("card.saveListing")}>
        {heart(saved)}{big && <span>{saved ? t("card.saved") : t("card.save")}</span>}
      </button>
    </form>
  );
}

export async function AdCard({ ad, saved = false, back = "/", countdown = false }: { ad: CardAd; saved?: boolean; back?: string; countdown?: boolean }) {
  const { t } = await getI18n();
  // Nota do vendedor (avaliações de negócios confirmados). Todos os cards da página saem numa consulta só.
  const rating = ad.sellerId ? await sellerRating(ad.sellerId) : null;
  const deal = activeDeal(ad);
  const boosted = isBoosted(ad);
  return (
    <div className={ad.previewHref ? "card card-yours" : "card"}>
      <Link href={adHref(ad)} className="card-link">
        <div className="card-img">
          {ad.images[0] ? <FramedPhoto src={ad.images[0]} /> : <span>{t("card.noPhoto")}</span>}
          <span className="badges">
            {ad.previewHref && <span className="badge badge-yours">Your ad</span>}
            {deal && <span className="badge badge-deal">-{deal.percent}%</span>}
            {boosted && <span className="badge badge-boost">{t("card.featured")}</span>}
            {!deal && !boosted && isNew(ad) && <span className="badge badge-new">{t("card.new")}</span>}
          </span>
          {ad.kind === "SERVICE" && <span className="tag">{t("card.service")}</span>}
          {deal && countdown && <Countdown until={deal.endsAt.toISOString()} />}
        </div>
        <div className="card-body">
          <span className="card-price">
            <strong className={deal ? "now deal" : "now"}>{ad.kind === "SERVICE" && ad.priceCents === 0 ? t("card.quote") : formatPrice(deal ? deal.priceCents : ad.priceCents)}</strong>
            {deal && <s>{formatPrice(ad.priceCents)}</s>}
          </span>
          <span className="card-title">{ad.title}</span>
          {rating && rating.reviews > 0 && (
            <span className="card-rating" title={t("reviews.cardTitle", { avg: rating.avg.toFixed(1), n: rating.reviews })}>
              <StarMeter value={rating.avg} size={13} label={false} />
              <b>{rating.avg.toFixed(1)}</b>
              <span>({rating.reviews})</span>
            </span>
          )}
          <small className="card-city">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
            {ad.city}
          </small>
        </div>
      </Link>
      <SaveButton adId={ad.id} saved={saved} back={back} />
    </div>
  );
}

export async function AdGrid({ ads, className = "grid", saved, back = "/" }: { ads: CardAd[]; className?: string; saved?: Set<string>; back?: string }) {
  if (ads.length === 0) {
    const { t } = await getI18n();
    return <p className="muted">{t("card.none")}</p>;
  }
  return <div className={className}>{ads.map((ad) => <AdCard key={ad.id} ad={ad} saved={saved?.has(ad.id)} back={back} />)}</div>;
}

/** Use em findMany para trazer o slug da loja junto com o anúncio. */
export const withStore = { seller: { select: { store: { select: { slug: true } } } } } as const;
