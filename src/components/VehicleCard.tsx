import Link from "next/link";
import { Fuel, Gauge, MapPin, Settings2 } from "lucide-react";
import { formatCarPrice as formatPrice } from "@/lib/vehicles";
import { activeDeal, isBoosted } from "@/lib/promo";
import { FUELS, REGIONS, TRANSMISSIONS, formatKm, labelOf, type priceGuide } from "@/lib/vehicles";
import { SaveButton } from "./AdCard";

export type VehicleCardAd = {
  id: string; title: string; priceCents: number; city: string; images: string[]; createdAt: Date;
  boostedUntil: Date | null; dealPriceCents: number | null; dealEndsAt: Date | null;
  vehicle: { year: number; odometerKm: number; transmission: string; fuel: string; region: string; sellerType: string; importHistory: string } | null;
};

export function PriceBadge({ guide }: { guide: ReturnType<typeof priceGuide> }) {
  if (!guide) return null;
  return <span className={`pg pg-${guide.tone}`} title={`Compared with ${guide.count} similar vehicles on Kiosk`}>{guide.label}</span>;
}

export function VehicleCard({ ad, guide, saved, back }: { ad: VehicleCardAd; guide: ReturnType<typeof priceGuide>; saved: boolean; back: string }) {
  const v = ad.vehicle!;
  const deal = activeDeal(ad);
  return (
    <article className="vcard">
      <Link href={`/listing/${ad.id}`} className="vcard-link">
        <div className="vcard-img">
          {ad.images[0] ? <img src={ad.images[0]} alt="" loading="lazy" /> : <span>No photo</span>}
          <span className="badges">
            {deal && <span className="badge badge-deal">-{deal.percent}%</span>}
            {isBoosted(ad) && <span className="badge badge-boost">★ Featured</span>}
            {v.sellerType === "TRADER" && <span className="badge badge-dealer">Dealer</span>}
          </span>
          <span className="vcard-count">{ad.images.length} photos</span>
        </div>
        <div className="vcard-body">
          <h3>{ad.title}</h3>
          <div className="vcard-specs">
            <span><Gauge size={14} aria-hidden="true" />{formatKm(v.odometerKm)}</span>
            <span><Settings2 size={14} aria-hidden="true" />{labelOf(TRANSMISSIONS, v.transmission)}</span>
            <span><Fuel size={14} aria-hidden="true" />{labelOf(FUELS, v.fuel)}</span>
          </div>
          <div className="vcard-price">
            <strong className={deal ? "deal" : ""}>{formatPrice(deal ? deal.priceCents : ad.priceCents)}</strong>
            {deal && <s className="muted">{formatPrice(ad.priceCents)}</s>}
            <PriceBadge guide={guide} />
          </div>
          <small className="muted vcard-loc"><MapPin size={13} aria-hidden="true" />{ad.city}, {labelOf(REGIONS, v.region)}</small>
        </div>
      </Link>
      <SaveButton adId={ad.id} saved={saved} back={back} />
    </article>
  );
}
