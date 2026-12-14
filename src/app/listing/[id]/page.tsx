import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { boostAd, endFlashDeal, setFlashDeal, startConversation } from "@/lib/actions";
import { activeDeal, BOOST_DAYS, isBoosted, MAX_ACTIVE_BOOSTS } from "@/lib/promo";
import { savedIds } from "@/lib/saved";
import { SaveButton } from "@/components/AdCard";
import { Countdown } from "@/components/Countdown";
import { ActionForm } from "@/components/ActionForm";
import { sellerMetrics } from "@/lib/ranking";
import { formatPrice } from "@/lib/format";
import { Stars, VerifiedBadge } from "@/components/Stars";
import { ReviewList } from "@/components/ReviewList";
import { DealerCin, PriceGuideBox, PrivateSaleNote, VehicleCheck, VehicleHighlights, VehicleSpecs } from "@/components/VehicleSections";
import { priceGuides } from "@/lib/vehicleData";
import { maskPlate } from "@/lib/vehicles";

export const dynamic = "force-dynamic";

export default async function AdPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ad = await db.ad.findUnique({
    where: { id },
    include: { category: true, vehicle: true, seller: { include: { store: true, verification: { select: { status: true } } } } },
  });
  if (!ad) notFound();
  const me = await currentUserId();
  const isOwner = me === ad.sellerId;
  const m = (await sellerMetrics([ad.sellerId])).get(ad.sellerId)!;
  const sellerName = ad.seller.store?.name ?? ad.seller.name;
  const deal = activeDeal(ad);
  const boosted = isBoosted(ad);
  const saved = (await savedIds()).has(ad.id);
  const coupon = ad.seller.store?.couponCode ? ad.seller.store : null;
  const sellerHref = ad.seller.store ? `/store/${ad.seller.store.slug}` : `/seller/${ad.sellerId}`;
  // Placa e VIN só vão para a página de quem entrou (nem escondidos no HTML para visitantes).
  const v = ad.vehicle && (me ? ad.vehicle : { ...ad.vehicle, plate: maskPlate(ad.vehicle.plate), vin: null });
  const guide = v ? (await priceGuides([{ adId: ad.id, make: v.make, model: v.model, year: v.year, priceCents: ad.priceCents }])).get(ad.id) ?? null : null;

  return (
    <>
      <nav className="muted crumbs"><Link href="/">Home</Link> › {v ? <Link href="/vehicles">Vehicles</Link> : <Link href={`/category/${ad.category.slug}`}>{ad.category.name}</Link>}{v && <> › <Link href={`/vehicles?make=${encodeURIComponent(v.make)}`}>{v.make}</Link> › <Link href={`/vehicles?make=${encodeURIComponent(v.make)}&model=${encodeURIComponent(v.model)}`}>{v.model}</Link></>}</nav>
      <div className="with-aside">
        <section>
          <div className="gallery">
            {ad.images.map((src, i) => <img key={src + i} src={src} alt={`Photo ${i + 1} of ${ad.images.length}`} />)}
          </div>
          {v && <VehicleSpecs v={v} />}
          {v && <DealerCin v={v} />}
          <div className="box">
            <h2>Description</h2>
            <p style={{ whiteSpace: "pre-line" }}>{ad.description}</p>
            <p className="muted">
              {v ? "Vehicle" : ad.kind === "SERVICE" ? "Service" : `Condition: ${ad.condition === "NEW" ? "New" : "Used"}`} · Listed on {ad.createdAt.toLocaleDateString("en-NZ")} · Ref #{ad.id.slice(-6)}
            </p>
          </div>
          <div className="box">
            <div className="row-between">
              <h2>Seller reviews</h2>
              {m.reviews > 0 && <Stars avg={m.avg} count={m.reviews} />}
            </div>
            <ReviewList targetId={ad.sellerId} take={5} />
          </div>
        </section>
        <aside>
          <div className="box stack">
            <div className="badges-inline">
              {deal && <span className="badge badge-deal">-{deal.percent}% flash deal</span>}
              {boosted && <span className="badge badge-boost">★ Featured</span>}
            </div>
            <h1>{ad.title}</h1>
            <div className="price-row">
              <strong className={deal ? "price deal" : "price"}>{formatPrice(deal ? deal.priceCents : ad.priceCents)}</strong>
              {deal && <s className="muted">{formatPrice(ad.priceCents)}</s>}
            </div>
            {deal && <Countdown until={deal.endsAt.toISOString()} />}
            {v && <PriceGuideBox guide={guide} />}
            {v && <VehicleHighlights v={v} />}
            <span className="muted">{ad.city}</span>
            {v && <PrivateSaleNote v={v} />}
            {v?.sellerType === "TRADER" && <a href="#cin" className="muted" style={{ fontSize: 13 }}>Registered trader {v.traderNumber} · see the Consumer Information Notice ↓</a>}
            {coupon && (
              <div className="coupon-inline">
                <span>Store coupon: <b>{coupon.couponText}</b></span>
                <span className="coupon-code">{coupon.couponCode}</span>
                <small className="muted">Mention the code in the chat.</small>
              </div>
            )}
            {isOwner ? (
              <Link href="/messages" className="btn-accent">See chats about this listing</Link>
            ) : (
              <form action={startConversation.bind(null, ad.id)}>
                <button className="btn-accent wide">Chat with the seller</button>
              </form>
            )}
            {!isOwner && <SaveButton adId={ad.id} saved={saved} back={`/listing/${ad.id}`} big />}
            <small className="muted">Kiosk doesn't handle payments. Agree on everything in the chat and, once you close the deal, create a receipt with an anti-fraud code. <Link href="/safety">Safety tips</Link></small>
            {!isOwner && <Link href={`/report?listing=${ad.id}`} className="muted" style={{ fontSize: 13 }}>⚑ Report this listing</Link>}
          </div>
          {v && <VehicleCheck v={v} signedIn={!!me} adId={ad.id} />}
          {isOwner && (
            <div className="box stack promote">
              <h2>Sell it faster</h2>
              <p className="muted">Free while Kiosk launches.</p>
              <ActionForm action={boostAd.bind(null, ad.id)} submit={boosted ? "Boosted ✓" : `Boost for ${BOOST_DAYS} days`} className="form">
                <span><b>Boost:</b> show up first in search and in Featured picks{boosted ? ` (until ${ad.boostedUntil!.toLocaleDateString("en-NZ")})` : ""}. Up to {MAX_ACTIVE_BOOSTS} listings at a time.</span>
              </ActionForm>
              {deal ? (
                <form action={endFlashDeal.bind(null, ad.id)} className="form">
                  <span><b>Flash deal live:</b> {formatPrice(deal.priceCents)} ({deal.percent}% off).</span>
                  <button className="btn-line">End flash deal</button>
                </form>
              ) : (
                <ActionForm action={setFlashDeal.bind(null, ad.id)} submit="Start flash deal" className="form">
                  <span><b>Flash deal:</b> a lower price for a short time, with a countdown on the home page.</span>
                  <div className="row">
                    <label>Deal price (NZ$)<input name="price" inputMode="decimal" required placeholder={((ad.priceCents * 0.8) / 100).toFixed(2)} /></label>
                    <label>For
                      <select name="hours" defaultValue="48"><option value="24">24 hours</option><option value="48">48 hours</option><option value="72">72 hours</option></select>
                    </label>
                  </div>
                </ActionForm>
              )}
              <Link href="/store/settings">Add a store coupon →</Link>
            </div>
          )}
          <div className="box stack">
            <strong>{sellerName}</strong>
            {ad.seller.verification?.status === "APPROVED" && <VerifiedBadge />}
            <span className="muted">{m.deals} confirmed deals · on Kiosk since {ad.seller.createdAt.getFullYear()}</span>
            <Link href={sellerHref}>Visit seller's store →</Link>
          </div>
        </aside>
      </div>
    </>
  );
}
