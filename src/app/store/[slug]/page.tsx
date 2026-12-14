import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { sellerMetrics } from "@/lib/ranking";
import { externalUrl, formatPrice } from "@/lib/format";
import { CATEGORIES } from "@/lib/categories";
import { AMBASSADOR_INVITES } from "@/lib/promo";
import { Stars, VerifiedBadge } from "@/components/Stars";
import { CustomerReviews } from "@/components/ReviewList";
import { AddListingCta } from "@/components/AddListingCta";

export const dynamic = "force-dynamic";

const SOCIALS = [["instagram", "Instagram"], ["facebook", "Facebook"], ["whatsapp", "WhatsApp"], ["tiktok", "TikTok"], ["youtube", "YouTube"], ["linkedin", "LinkedIn"]] as const;

export default async function StorePage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { slug } = await params;
  const sp = await searchParams;
  const tabParam = typeof sp.tab === "string" ? sp.tab : undefined;
  const store = await db.store.findUnique({ where: { slug }, include: { user: { include: { verification: true } } } });
  if (!store) notFound();
  const me = await currentUserId();
  const [ads, metrics, invited] = await Promise.all([
    db.ad.findMany({ where: { sellerId: store.userId, status: "ACTIVE" }, orderBy: { createdAt: "desc" } }),
    sellerMetrics([store.userId]),
    db.user.count({ where: { referredById: store.userId } }),
  ]);
  const m = metrics.get(store.userId)!;
  const services = ads.filter((a) => a.kind === "SERVICE");
  const products = ads.filter((a) => a.kind === "PRODUCT");
  const tab = tabParam === "products" || services.length === 0 ? "products" : "services";
  const list = tab === "services" ? services : products;
  const fg = store.darkText ? "#1c1b1a" : "#ffffff";
  const segment = CATEGORIES.find((c) => c.slug === store.segment)?.name;
  const firstAd = ads[0];

  return (
    <div className="store" style={{ "--store": store.color, "--store-fg": fg } as React.CSSProperties}>
      <section className="store-hero">
        <div className="store-logo">{store.logoUrl ? <img src={store.logoUrl} alt={`${store.name} logo`} /> : store.name.slice(0, 2).toUpperCase()}</div>
        <div className="store-info">
          <span className="store-meta">
            {store.user.verification?.status === "APPROVED" && "✓ Verified · "}{segment ?? "Store"}{store.user.city ? ` · ${store.user.city}` : ""}{invited >= AMBASSADOR_INVITES ? " · 🏅 Kiosk Ambassador" : ""}
          </span>
          <h1>{store.name}</h1>
          {store.description && <p>{store.description}</p>}
          <div className="store-stats">
            {m.reviews > 0 && <a href="#reviews" className="store-rating"><Stars avg={m.avg} count={m.reviews} /></a>}
            <span><strong>{m.deals}</strong> confirmed deals</span>
            {m.reviews > 0 && <span><strong>{m.recommend}%</strong> recommend</span>}
          </div>
        </div>
        <div className="store-actions">
          {me === store.userId ? (
            <>
              {store.user.verification?.status === "APPROVED" && <Link href="/sell" className="store-btn">+ Add a listing</Link>}
              <Link href="/store/settings" className={store.user.verification?.status === "APPROVED" ? "store-btn-outline" : "store-btn"}>Customise page</Link>
            </>
          ) : firstAd ? (
            <Link href={`/listing/${firstAd.id}`} className="store-btn">Chat with us</Link>
          ) : null}
          <Link href={`/store/${store.slug}/card`} className="store-btn-outline">Business card</Link>
          {store.website && <a href={externalUrl(store.website)!} target="_blank" rel="noopener noreferrer" className="store-btn-outline">Official website</a>}
        </div>
      </section>

      {me === store.userId && <AddListingCta status={store.user.verification?.status} count={ads.length} />}

      {store.couponCode && (
        <div className="coupon-banner">
          <span className="coupon-store">Store coupon</span>
          <strong>{store.couponText}</strong>
          <span className="coupon-code">{store.couponCode}</span>
          <small>Mention the code when you chat with {store.name}.</small>
        </div>
      )}

      <nav className="socials" aria-label="Social media">
        {SOCIALS.filter(([k]) => store[k]).map(([k, label]) => (
          <a key={k} href={externalUrl(store[k])!} target="_blank" rel="noopener noreferrer"><span className="dot" />{label}</a>
        ))}
      </nav>

      <div className="tabs" role="tablist">
        {services.length > 0 && <Link href="?tab=services" role="tab" aria-selected={tab === "services"}>Services ({services.length})</Link>}
        <Link href="?tab=products" role="tab" aria-selected={tab === "products"}>Products ({products.length})</Link>
      </div>
      <div className="grid">
        {list.map((ad) => (
          <Link key={ad.id} href={`/listing/${ad.id}`} className="card">
            <div className="card-img">
              {ad.images[0] ? <img src={ad.images[0]} alt="" /> : <span>No photo</span>}
              <span className="price-tag"><span className="price-tag-hole" aria-hidden="true" />{formatPrice(ad.priceCents)}</span>
            </div>
            <div className="card-body"><span className="card-title">{ad.title}</span><small className="card-city">{ad.images.length} photos</small></div>
          </Link>
        ))}
        {list.length === 0 && <p className="muted">Nothing here yet.</p>}
      </div>

      <div className="box" style={{ marginTop: 32 }}>
        <CustomerReviews sellerId={store.userId} basePath={`/store/${store.slug}`} searchParams={sp} />
      </div>
      {me !== store.userId && (
        <p className="muted" style={{ fontSize: 13, marginTop: 24 }}>
          Store names, logos and business cards are published by the seller. Something wrong or copied from your brand?{" "}
          <Link href={`/report?store=${store.slug}`}>Report this store</Link>
        </p>
      )}
    </div>
  );
}
