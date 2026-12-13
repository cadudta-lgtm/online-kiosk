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
  const heroImgs = ads.flatMap((a) => a.images.slice(0, 1)).slice(0, 3);

  return (
    <>
      <section className="hero-banner">
        <div className="hero-copy">
          <span className="eyebrow"><span className="pulse" aria-hidden="true" />Aotearoa's trusted local marketplace</span>
          <h1>Where the best <em>deals</em> meet.</h1>
          <p className="hero-sub">Buy and sell directly with verified local sellers. Agree on the details in chat, then lock it in with an anti-fraud receipt.</p>
          <div className="hero-ctas">
            <Link href="/search" className="btn-accent btn-lg">Start browsing</Link>
            <Link href="/sell" className="btn-ghost btn-lg">Sell something</Link>
          </div>
          <ul className="hero-points">
            <li><Check />ID-verified sellers</li>
            <li><Check />Receipts confirmed by both sides</li>
            <li><Check />No fees to chat</li>
          </ul>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="tile t1">{heroImgs[0] && <img src={heroImgs[0]} alt="" />}</div>
          <div className="tile t2">{heroImgs[1] && <img src={heroImgs[1]} alt="" />}</div>
          <div className="tile t3">{heroImgs[2] && <img src={heroImgs[2]} alt="" />}</div>
          <div className="float-card receipt-chip">
            <small>Sale receipt</small>
            <strong>KSK-7Q4M-28XD</strong>
            <span className="chip-ok"><Check />Confirmed by buyer &amp; seller</span>
          </div>
          <div className="float-card seller-chip">
            <span className="avatar">SL</span>
            <span><strong>Studio Lumen</strong><small>★ 5.0 · Verified seller</small></span>
          </div>
        </div>
      </section>

      <section className="trust-strip" aria-label="Why Kiosk">
        <div><Shield /><span><strong>Verified sellers</strong><small>NZ driver licence or passport, plus selfie check</small></span></div>
        <div><Receipt /><span><strong>Anti-fraud receipts</strong><small>Every closed deal gets a unique, checkable code</small></span></div>
        <div><Chat /><span><strong>Chat in one place</strong><small>Your conversation history is your evidence</small></span></div>
      </section>

      <section className="featured">
        {featured.map((f) => (
          <div key={f.slug} className="feature-card" style={{ background: f.bg }}>
            <div className="feature-head">
              <span>{f.subtitle}</span>
              <Link href={`/category/${f.slug}`} className="see-more">See more <span aria-hidden="true">→</span></Link>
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
            <h2>Top rated sellers</h2>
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
                <span><strong>{m.deals}</strong><small>deals</small></span>
                <span><strong>{m.reviews}</strong><small>reviews</small></span>
                <span><strong>{m.recommend}%</strong><small>recommend</small></span>
              </div>
              <VerifiedBadge />
            </Link>
          ))}
        </div>
      </section>

      <div className="section-head">
        <h2>Fresh listings</h2>
        <Link href="/search" className="see-more">View all <span aria-hidden="true">→</span></Link>
      </div>
      <AdGrid ads={ads} />
    </>
  );
}

const svg = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;
function Check() { return <svg {...svg} width={16} height={16} strokeWidth={2.4}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>; }
function Shield() { return <svg {...svg}><path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z" /><path d="M9 12l2 2 4-4" /></svg>; }
function Receipt() { return <svg {...svg}><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /><path d="M9 8h6M9 12h6M9 16h3" /></svg>; }
function Chat() { return <svg {...svg}><path d="M4 5h16v11H9l-5 4z" /><path d="M8 10h8M8 13h5" /></svg>; }
