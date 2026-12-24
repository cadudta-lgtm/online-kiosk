import Link from "next/link";
import "@/app/store/[slug]/storefront.css";
import { storefrontFor, fontUrl } from "@/lib/storefronts";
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
import { CustomerReviews } from "@/components/ReviewList";
import { DealerCin, PriceGuideBox, PrivateSaleNote, VehicleCheck, VehicleHighlights, VehicleKeyFacts, VehicleSpecs } from "@/components/VehicleSections";
import { framing, productLines } from "@/lib/productLines";
import { VehicleGallery } from "@/components/VehicleGallery";
import { FinanceCalculator } from "@/components/FinanceCalculator";
import { SimilarVehicles } from "@/components/SimilarVehicles";
import { Calculator } from "lucide-react";
import { priceGuidesFor } from "@/lib/vehicleData";
import { maskPlate } from "@/lib/vehicles";
import { getI18n } from "@/lib/i18n/server";
import { catLabel } from "@/lib/i18n/translate";
import { ShareListing } from "./ShareListing";
import { DealSafety } from "@/components/DealSafety";

export const dynamic = "force-dynamic";

export default async function AdPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { id } = await params;
  const sp = await searchParams;
  const isNew = typeof sp.new === "string" ? sp.new : undefined;
  const updated = typeof sp.updated === "string" ? sp.updated : undefined;
  const ad = await db.ad.findUnique({
    where: { id },
    include: { category: true, vehicle: true, seller: { include: { store: true, verification: { select: { status: true } } } } },
  });
  if (!ad) notFound();
  const me = await currentUserId();
  const { t, date } = await getI18n();
  const isOwner = me === ad.sellerId;
  // Conta a visualização (o dono não conta).
  if (!isOwner) await db.ad.update({ where: { id: ad.id }, data: { views: { increment: 1 } }, select: { id: true } }).catch(() => null);
  const m = (await sellerMetrics([ad.sellerId])).get(ad.sellerId)!;
  const sellerName = ad.seller.store?.name ?? ad.seller.name;
  const deal = activeDeal(ad);
  const boosted = isBoosted(ad);
  const saved = (await savedIds()).has(ad.id);
  const coupon = ad.seller.store?.couponCode ? ad.seller.store : null;
  const sellerHref = ad.seller.store ? `/store/${ad.seller.store.slug}` : `/seller/${ad.sellerId}`;
  // Placa e VIN só vão para a página de quem entrou (nem escondidos no HTML para visitantes).
  const v = ad.vehicle && (me ? ad.vehicle : { ...ad.vehicle, plate: maskPlate(ad.vehicle.plate), vin: null });
  const guide = v ? (await priceGuidesFor([{ id: ad.id, make: v.make, model: v.model, year: v.year, priceCents: ad.priceCents }])).get(ad.id) ?? null : null;

  const asideNode = (
    <aside>
      <div className="box stack">
        <div className="badges-inline">
          {deal && <span className="badge badge-deal">{t("listing.flashBadge", { p: deal.percent })}</span>}
          {boosted && <span className="badge badge-boost">{t("card.featured")}</span>}
        </div>
        <h1>{ad.title}</h1>
        {m.reviews > 0 && (
          <a href="#reviews" className="listing-rating" title="Seller rating from verified deals"><Stars avg={m.avg} count={m.reviews} /></a>
        )}
        <div className="price-row">
          <strong className={deal ? "price deal" : "price"}>{ad.kind === "SERVICE" && ad.priceCents === 0 ? t("card.quote") : formatPrice(deal ? deal.priceCents : ad.priceCents)}</strong>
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
            <span>{t("listing.coupon")} <b>{coupon.couponText}</b></span>
            <span className="coupon-code">{coupon.couponCode}</span>
            <small className="muted">{t("listing.couponHint")}</small>
          </div>
        )}
        {isOwner ? (
          <Link href="/messages" className="btn-accent">{t("listing.ownerChats")}</Link>
        ) : (
          <form action={startConversation.bind(null, ad.id)}>
            <button className="btn-accent wide">{t("listing.chat")}</button>
          </form>
        )}
        {!isOwner && <SaveButton adId={ad.id} saved={saved} back={`/listing/${ad.id}`} big />}
        <small className="muted">{t("listing.noPayments")} <Link href="/safety">{t("listing.safety")}</Link></small>
        {!isOwner && <DealSafety />}
        {!isOwner && <Link href={`/report?listing=${ad.id}`} className="muted" style={{ fontSize: 13 }}>{t("listing.report")}</Link>}
      </div>
      {v && <VehicleCheck v={v} signedIn={!!me} adId={ad.id} />}
      {isOwner && (
        <div className="box stack promote">
          <h2>{t("listing.sellFaster")}</h2>
          <p className="muted">{t("listing.freeLaunch")}</p>
          <ActionForm action={boostAd.bind(null, ad.id)} submit={boosted ? t("listing.boosted") : t("listing.boostFor", { n: BOOST_DAYS })} className="form">
            <span><b>{t("listing.boostLabel")}</b> {t("listing.boostText")}{boosted ? t("listing.boostUntil", { date: date(ad.boostedUntil!) }) : ""}. {t("listing.boostMax", { n: MAX_ACTIVE_BOOSTS })}</span>
          </ActionForm>
          {deal ? (
            <form action={endFlashDeal.bind(null, ad.id)} className="form">
              <span><b>{t("listing.flashLive")}</b> {t("listing.flashOff", { price: formatPrice(deal.priceCents), p: deal.percent })}</span>
              <button className="btn-line">{t("listing.endFlash")}</button>
            </form>
          ) : (
            <ActionForm action={setFlashDeal.bind(null, ad.id)} submit={t("listing.startFlash")} className="form">
              <span><b>{t("listing.flashLabel")}</b> {t("listing.flashText")}</span>
              <div className="row">
                <label>{t("listing.dealPrice")}<input name="price" inputMode="decimal" required placeholder={((ad.priceCents * 0.8) / 100).toFixed(2)} /></label>
                <label>{t("listing.for")}
                  <select name="hours" defaultValue="48">{[24, 48, 72].map((h) => <option key={h} value={String(h)}>{t("listing.hours", { n: h })}</option>)}</select>
                </label>
              </div>
            </ActionForm>
          )}
          <Link href="/store/settings">{t("listing.addCoupon")}</Link>
        </div>
      )}
      <div className="box stack">
        <strong>{sellerName}</strong>
        {ad.seller.verification?.status === "APPROVED" && <VerifiedBadge />}
        <span className="muted">{t("listing.sellerDeals", { n: m.deals, year: ad.seller.createdAt.getFullYear() })}</span>
        <Link href={sellerHref}>{t("listing.visitStore")}</Link>
      </div>
    </aside>
  );

  // Anúncio de loja com tema: a página segue a cor da loja (fundo, cabeçalho e rodapé).
  const front = ad.seller.store ? storefrontFor(ad.seller.store.segment, ad.seller.store.slug) : undefined;
  const theme = front?.theme ?? "classic";
  // Tipos que usam a cor da própria loja (academia, mercado): o botão principal também fica nessa cor.
  const ownColor = front?.ownWords && !ad.seller.store!.darkText ? { "--awning": ad.seller.store!.color, "--awning-2": ad.seller.store!.color } : {};
  const own = { ...ownColor, ...(front?.font ? { "--mk-head": `"${front.font}", sans-serif`, "--mk-body": `"${front.font}", sans-serif` } : {}) } as React.CSSProperties;

  return (
    <div className={theme !== "classic" ? `sf-pt sf-pt-${theme}${front?.ownWords ? " sf-own" : ""}` : undefined} style={own}>
      {front && fontUrl(front) && <link rel="stylesheet" href={fontUrl(front)} precedence="default" />}
      {isOwner && (
        <div className={`live-banner st-${ad.status.toLowerCase()}`} role="status">
          <div>
            {ad.status === "ACTIVE" ? (
              <>
                <strong>{isNew ? "🎉 Your listing is live!" : updated ? "✓ Changes saved. Your listing is live." : "✓ This listing is live."}</strong>
                <span>Anyone can find it in search, in {ad.category.name} and on your store page. {ad.views} view{ad.views === 1 ? "" : "s"} so far.</span>
              </>
            ) : (
              <>
                <strong>{ad.status === "PAUSED" ? "This listing is paused" : "This listing is marked as sold"}</strong>
                <span>It's hidden from search and your store page. You can change that in your seller dashboard.</span>
              </>
            )}
          </div>
          <div className="live-banner-actions">
            {ad.status === "ACTIVE" && <ShareListing id={ad.id} title={ad.title} />}
            <Link href={`/sell/${ad.id}/edit`} className="btn-line">Edit</Link>
            <Link href="/dashboard#listings" className="btn-line">Seller dashboard</Link>
          </div>
        </div>
      )}
      {!isOwner && ad.status !== "ACTIVE" && <p className="notice">{ad.status === "SOLD" ? "This item has been sold." : "This listing is not available right now."}</p>}
      <nav className="muted crumbs"><Link href="/">{t("nav.home")}</Link> › {v ? <Link href="/vehicles">{t("cat.vehicles")}</Link> : <Link href={`/category/${ad.category.slug}`}>{catLabel(t, ad.category.slug, ad.category.name)}</Link>}{v && <> › <Link href={`/vehicles?make=${encodeURIComponent(v.make)}`}>{v.make}</Link> › <Link href={`/vehicles?make=${encodeURIComponent(v.make)}&model=${encodeURIComponent(v.model)}`}>{v.model}</Link></>}</nav>
      {v ? (
        <>
          <VehicleGallery images={ad.images} title={ad.title} />
          <div className="with-aside vlayout">
            <section>
              <div className="box">
                <h2>Overview</h2>
                <VehicleKeyFacts v={v} />
              </div>
              <VehicleSpecs v={v} />
              <DealerCin v={v} />
              <div className="box">
                <h2>{t("listing.description")}</h2>
                <p style={{ whiteSpace: "pre-line" }}>{ad.description}</p>
                <p className="muted">{t("listing.listedOn", { date: date(ad.createdAt) })} · {t("listing.ref", { id: ad.id.slice(-6) })}</p>
              </div>
              <div className="box">
                <h2><Calculator size={22} aria-hidden="true" /> Finance estimate</h2>
                <FinanceCalculator price={Math.round((deal ? deal.priceCents : ad.priceCents) / 100)} />
              </div>
            </section>
            {asideNode}
          </div>
          <SimilarVehicles exclude={ad.id} make={v.make} body={v.bodyType} />
        </>
      ) : (
        <div className="with-aside">
        <section>
          <div className="gallery">
            {ad.images.map((src, i) => <img key={src + i} src={src} style={{ objectPosition: framing(src).pos }} alt={t("listing.photo", { i: i + 1, n: ad.images.length })} />)}
          </div>
          <div className="box">
            <h2>{t("listing.description")}</h2>
            {/* Lojas de beleza e importadoras: "Brand:", "Was:", "From:", "Course:" e afins são marcações do cartão, não texto para o cliente ler. */}
            <p style={{ whiteSpace: "pre-line" }}>{theme === "glow" || theme === "world" || theme === "brasa" || theme === "rodizio" ? productLines(ad.description).text : ad.description}</p>
            <p className="muted">
              {v ? t("cat.vehicles") : ad.kind === "SERVICE" ? t("listing.service") : t("listing.condition", { c: ad.condition === "NEW" ? t("search.new") : t("search.used") })} · {t("listing.listedOn", { date: date(ad.createdAt) })} · {t("listing.ref", { id: ad.id.slice(-6) })}
            </p>
          </div>
        </section>
          {asideNode}
        </div>
      )}
      <div className="box">
        <CustomerReviews sellerId={ad.sellerId} basePath={`/listing/${ad.id}`} searchParams={sp} pageSize={5} sellerName={sellerName} />
      </div>
    </div>
  );
}
