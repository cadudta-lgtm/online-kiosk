import Link from "next/link";
import { db } from "@/lib/db";
import { FEATURED } from "@/lib/categories";
import { formatPrice } from "@/lib/format";
import { AdGrid, withStore } from "@/components/AdCard";
import { topSellers } from "@/lib/ranking";
import { CATEGORIES } from "@/lib/categories";
import { Stars, VerifiedBadge } from "@/components/Stars";

export const dynamic = "force-dynamic";

const SEGMENTS = ["services", "electronics", "home", "sports", "women"];

export default async function Home({ searchParams }: { searchParams: Promise<{ seg?: string }> }) {
  const { seg } = await searchParams;
  const segment = SEGMENTS.includes(seg ?? "") ? seg : undefined;
  const [ads, featured, tops] = await Promise.all([
    db.ad.findMany({ where: { status: "ACTIVE" }, include: withStore, orderBy: { createdAt: "desc" }, take: 24 }),
    Promise.all(
      FEATURED.map(async (f) => ({
        ...f,
        ads: await db.ad.findMany({
          where: { status: "ACTIVE", category: { slug: f.slug } },
          orderBy: { createdAt: "desc" },
          take: 3,
        }),
      })),
    ),
    topSellers(segment),
  ]);

  return (
    <>
      <section className="banner">
        <div className="banner-text">
          <div className="banner-brand"><span className="logo">kiosk<span>.</span></span><span className="slogan">Where the best deals meet</span></div>
          <h1>Today's finds</h1>
          <p className="banner-sub">Deal directly with sellers, right in the chat</p>
          <p className="banner-note">Kiosk connects buyers and sellers. Price, payment and delivery are agreed between you in the chat.</p>
        </div>
        <div className="banner-art" aria-hidden="true">
          {["#f2a93b", "#dce8ea", "#164c5a", "#e9e2d3", "#7cc6a4", "#efe0da"].map((c) => <div key={c} style={{ background: c }} />)}
        </div>
        <Link href="/search" className="btn-sell banner-cta">Learn more</Link>
      </section>

      <section className="featured">
        {featured.map((f) => (
          <div key={f.slug} className="feature-card" style={{ background: f.bg }}>
            <div className="feature-head">
              <span>{f.subtitle}</span>
              <Link href={`/category/${f.slug}`}>See more →</Link>
            </div>
            <h2>{f.title}</h2>
            <div className="feature-items">
              {f.ads.length === 0 && <p className="muted">Be the first to list here.</p>}
              {f.ads.map((ad, i) => (
                <Link key={ad.id} href={`/listing/${ad.id}`} style={{ height: [150, 190, 160][i] }}>
                  {ad.images[0] && <img src={ad.images[0]} alt="" />}
                  <span>{ad.title}</span>
                  <strong>{formatPrice(ad.priceCents)}</strong>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="tops">
        <div className="row-between">
          <div>
            <h2>Top rated</h2>
            <p className="muted">Verified sellers with top ratings from customers with confirmed deals.</p>
          </div>
          <nav className="pills" aria-label="Segment">
            <Link href="/" aria-current={!segment ? "true" : undefined}>All</Link>
            {SEGMENTS.map((s) => (
              <Link key={s} href={`/?seg=${s}`} aria-current={segment === s ? "true" : undefined}>{CATEGORIES.find((c) => c.slug === s)?.name ?? s}</Link>
            ))}
          </nav>
        </div>
        {tops.length === 0 && <p className="muted">No top-rated sellers in this segment yet.</p>}
        <div className="top-grid">
          {tops.map(({ store, m }) => (
            <Link key={store.id} href={`/store/${store.slug}`} className="top-card">
              <div className="top-head">
                <span className="top-logo" style={{ background: store.color }}>{store.logoUrl ? <img src={store.logoUrl} alt="" /> : store.name.slice(0, 2).toUpperCase()}</span>
                <span><strong>{store.name}</strong><small className="muted">{CATEGORIES.find((c) => c.slug === store.segment)?.name ?? "Store"}</small></span>
              </div>
              <Stars avg={m.avg} count={m.reviews} />
              <div className="top-metrics">
                <span><strong>{m.deals}</strong><small>confirmed deals</small></span>
                <span><strong>{m.reviews}</strong><small>reviews</small></span>
                <span><strong>{m.recommend}%</strong><small>recommend</small></span>
              </div>
              <VerifiedBadge />
            </Link>
          ))}
        </div>
      </section>

      <h2>Recent listings</h2>
      <AdGrid ads={ads} />
    </>
  );
}
