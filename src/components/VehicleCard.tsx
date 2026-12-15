import Link from "next/link";
import { Calendar, Fuel, Gauge, MapPin, Settings2, Store, Zap } from "lucide-react";
import { activeDeal, isBoosted } from "@/lib/promo";
import { FUELS, REGIONS, TRANSMISSIONS, expiryStatus, formatCarPrice, labelOf, type priceGuide } from "@/lib/vehicles";
import type { VItem } from "@/lib/vehicleCatalog";
import { SaveButton } from "./AdCard";

type Guide = ReturnType<typeof priceGuide>;

export function PriceBadge({ guide }: { guide: Guide }) {
  if (!guide) return null;
  return <span className={`pg pg-${guide.tone}`} title={`Compared with ${guide.count} similar vehicles on Kiosk`}>{guide.label}</span>;
}

const km = (n: number) => `${n.toLocaleString("en-NZ")} km`;
const green = (fuel: string) => fuel === "ELECTRIC" || fuel === "HYBRID" || fuel === "PLUGIN_HYBRID";

function Badges({ v }: { v: VItem }) {
  const deal = activeDeal(v);
  return (
    <span className="badges">
      {v.demo && <span className="badge badge-example">Example</span>}
      {deal && <span className="badge badge-deal">-{deal.percent}%</span>}
      {isBoosted(v) && <span className="badge badge-boost">★ Featured</span>}
      {green(v.fuel) && <span className="badge badge-ev"><Zap size={11} aria-hidden="true" />{labelOf(FUELS, v.fuel)}</span>}
    </span>
  );
}

function Price({ v, guide }: { v: VItem; guide: Guide }) {
  const deal = activeDeal(v);
  return (
    <div className="mc-price">
      <strong className={deal ? "deal" : ""}>{formatCarPrice(deal ? deal.priceCents : v.priceCents)}</strong>
      {deal && <s>{formatCarPrice(v.priceCents)}</s>}
      <PriceBadge guide={guide} />
    </div>
  );
}

/** Card vertical (vitrines da página inicial de Vehicles). */
export function VTile({ v, guide }: { v: VItem; guide: Guide }) {
  return (
    <Link href={v.href} className="mtile">
      <div className="mtile-img"><img src={v.images[0]} alt="" loading="lazy" /><Badges v={v} /><span className="mc-count">{v.images.length} photos</span></div>
      <div className="mtile-body">
        <h3><span>{v.year} {v.make} {v.model}</span><small>{v.variant}</small></h3>
        <div className="mc-specs"><span><Gauge size={14} aria-hidden="true" />{km(v.odometerKm)}</span><span><Settings2 size={14} aria-hidden="true" />{labelOf(TRANSMISSIONS, v.transmission)}</span></div>
        <Price v={v} guide={guide} />
        <small className="mc-loc"><MapPin size={13} aria-hidden="true" />{v.city}, {labelOf(REGIONS, v.region)}</small>
      </div>
    </Link>
  );
}

/** Card horizontal rico (resultados da busca). */
export function VRow({ v, guide, saved, back }: { v: VItem; guide: Guide; saved: boolean; back: string }) {
  const wof = expiryStatus(v.wofExpiry);
  return (
    <article className="mrow">
      <Link href={v.href} className="mrow-link">
        <div className="mrow-img">
          <img src={v.images[0]} alt="" loading="lazy" />
          <Badges v={v} />
          <span className="mc-count">{v.images.length} photos</span>
        </div>
        <div className="mrow-thumbs" aria-hidden="true">{v.images.slice(1, 3).map((s, i) => <img key={i} src={s} alt="" loading="lazy" />)}</div>
        <div className="mrow-body">
          <h3><span>{v.year} {v.make} {v.model}</span> <small>{v.variant}</small></h3>
          <ul className="mrow-specs">
            <li><Calendar size={16} aria-hidden="true" /><b>{v.year}</b></li>
            <li><Gauge size={16} aria-hidden="true" /><b>{km(v.odometerKm)}</b></li>
            <li><Settings2 size={16} aria-hidden="true" /><b>{labelOf(TRANSMISSIONS, v.transmission)}</b></li>
            <li><Fuel size={16} aria-hidden="true" /><b>{labelOf(FUELS, v.fuel)}</b></li>
          </ul>
          <div className="mrow-tags">
            {v.importHistory === "NZ_NEW" && <span>NZ new</span>}
            {wof.tone === "good" && <span>WoF current</span>}
            {v.engineCc && <span>{(v.engineCc / 1000).toFixed(1)}L</span>}
            {v.drive && v.drive !== "2WD" && <span>{v.drive}</span>}
          </div>
          <div className="mrow-foot">
            <Price v={v} guide={guide} />
            <small className="mc-loc"><MapPin size={13} aria-hidden="true" />{v.city}, {labelOf(REGIONS, v.region)}</small>
            <small className="mc-seller">{v.dealer ? <><Store size={13} aria-hidden="true" />{v.dealer} · Dealer</> : "Private seller"}</small>
          </div>
        </div>
      </Link>
      {!v.demo && <SaveButton adId={v.id} saved={saved} back={back} />}
    </article>
  );
}
