import Link from "next/link";
import { db } from "@/lib/db";
import { FEATURED, CATEGORIES } from "@/lib/categories";
import { formatPrice } from "@/lib/format";
import { AdCard, AdGrid, withStore } from "@/components/AdCard";
import { topSellers } from "@/lib/ranking";
import { DEMO_ADS, SPONSORED_ADS, type SponsoredAd } from "@/lib/sponsored";
import { savedIds } from "@/lib/saved";
import { Countdown } from "@/components/Countdown";

export const dynamic = "force-dynamic";

const SEGMENTS = ["services", "electronics", "home", "sports", "women"];
const TILE_COLOURS = ["#FF5A1F", "#FFC83D", "#00B3A4", "#FF2E63", "#2D6BFF", "#7B2FF7", "#FFE3D3", "#C9F2EC"];

export default async function Home({ searchParams }: { searchParams: Promise<{ seg?: string }> }) {
  const { seg } = await searchParams;
  const segment = SEGMENTS.includes(seg ?? "") ? seg : undefined;
  const now = new Date();
  const [ads, featured, tops, adCount, sellerCount, flash, boosted, coupons, saved] = await Promise.all([
    db.ad.findMany({ where: { status: "ACTIVE" }, include: withStore, orderBy: { createdAt: "desc" }, take: 36 }),
    Promise.all(
      FEATURED.map(async (f) => ({
        ...f,
        ads: await db.ad.findMany({ where: { status: "ACTIVE", category: { slug: f.slug } }, orderBy: { createdAt: "desc" }, take: 3 }),
      })),
    ),
    topSellers(segment),
    db.ad.count({ where: { status: "ACTIVE" } }),
    db.sellerVerification.count({ where: { status: "APPROVED" } }),
    db.ad.findMany({ where: { status: "ACTIVE", dealEndsAt: { gt: now }, dealPriceCents: { not: null } }, include: withStore, orderBy: { dealEndsAt: "asc" }, take: 12 }),
    db.ad.findMany({ where: { status: "ACTIVE", boostedUntil: { gt: now } }, include: withStore, orderBy: { boostedUntil: "desc" }, take: 12 }),
    db.store.findMany({ where: { couponCode: { not: null } }, orderBy: { updatedAt: "desc" }, take: 6 }),
    savedIds(),
  ]);
  const firstFlashEnd = flash[0]?.dealEndsAt;

  // Mosaico vivo: fotos reais dos anúncios; completa com blocos de cor se houver poucas.
  const photos = ads.flatMap((a) => a.images.slice(0, 2));
  const tiles = Array.from({ length: 15 }, (_, i) => photos[i] ?? null);
  const columns = [0, 1, 2].map((c) => tiles.filter((_, i) => i % 3 === c));
  const deals = ads.slice(0, 12);
  const [first, second, third] = tops;
  const podium = [second, first, third].filter(Boolean);
  const rest = tops.slice(3);

  return (
    <>
      {/* 1. Abertura: promessa + mosaico vivo de anúncios reais */}
      <section className="hero">
        <div className="hero-copy">
          <span className="kicker kicker-light">New Zealand&apos;s local market</span>
          <h1>Where the best deals <span className="hl">meet.</span></h1>
          <p className="hero-sub">Everything from your neighbourhood in one place: things, services and small local shops. Chat with verified sellers and close the deal with a receipt both sides confirm.</p>
          <form action="/search" className="hero-search" role="search">
            <input name="q" placeholder="What are you looking for?" aria-label="Search listings" />
            <button className="btn-accent">Find it near you</button>
          </form>
          <dl className="hero-stats">
            <div><dt>Live listings</dt><dd data-count={adCount}>{adCount}</dd></div>
            <div><dt>Verified sellers</dt><dd data-count={sellerCount}>{sellerCount}</dd></div>
            <div><dt>Fees to chat</dt><dd>$0</dd></div>
          </dl>
        </div>
        <div className="mosaic" aria-hidden="true">
          {columns.map((col, c) => (
            <div key={c} className={`mosaic-col m${c}`}>
              {[...col, ...col].map((src, i) => (
                <div key={i} className="mosaic-tile" style={{ background: TILE_COLOURS[(i + c * 3) % TILE_COLOURS.length] }}>
                  {src && <img src={src} alt="" loading="lazy" />}
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* Faixa de confiança */}
      <ul className="perks" aria-label="Why Kiosk">
        <li><b>$0</b> to list and chat</li>
        <li><b>✓</b> ID-verified sellers</li>
        <li><b>KSK</b> anti-fraud receipts</li>
        <li><b>★</b> reviews only from real deals</li>
      </ul>

      {/* Ofertas relâmpago com contagem regressiva */}
      {flash.length > 0 && (
        <section className="block flash" id="deals">
          <div className="section-head">
            <div>
              <span className="kicker">⚡ Limited time</span>
              <h2>Flash deals</h2>
            </div>
            {firstFlashEnd && <Countdown until={firstFlashEnd.toISOString()} label="Next deal ends in" />}
          </div>
          <div className="rail" tabIndex={0} aria-label="Flash deals">
            {flash.map((ad) => <AdCard key={ad.id} ad={ad} saved={saved.has(ad.id)} countdown />)}
          </div>
        </section>
      )}

      {/* Anúncios impulsionados */}
      {boosted.length > 0 && (
        <section className="block featured">
          <div className="section-head">
            <div>
              <span className="kicker">★ Boosted by sellers</span>
              <h2>Featured picks</h2>
            </div>
            <Link href="/sell" className="see-more">Get your listing here <span aria-hidden="true">→</span></Link>
          </div>
          <div className="rail" tabIndex={0} aria-label="Featured listings">
            {boosted.map((ad) => <AdCard key={ad.id} ad={ad} saved={saved.has(ad.id)} />)}
          </div>
        </section>
      )}

      {/* 2. Ofertas do dia */}
      <section className="block">
        <div className="section-head">
          <div>
            <span className="kicker">Fresh today</span>
            <h2>Today&apos;s deals</h2>
          </div>
          <Link href="/search" className="see-more">See everything <span aria-hidden="true">→</span></Link>
        </div>
        {deals.length === 0 ? <p className="muted">No listings yet. <Link href="/sell">Be the first to sell.</Link></p> : (
          <div className="rail" tabIndex={0} aria-label="Today's deals">
            {deals.map((ad) => <AdCard key={ad.id} ad={ad} saved={saved.has(ad.id)} />)}
          </div>
        )}
      </section>

      {/* 3. Categorias em destaque (cartões em retrato) + navegar em uma linha */}
      <section className="block">
        <div className="stalls">
          {featured.map((f, i) => (
            <Link key={f.slug} href={`/category/${f.slug}`} className={`stall stall-${i}`} style={{ background: f.bg }}>
              <span className="stall-sub">{f.subtitle}</span>
              <h2>{f.title}</h2>
              <span className="stall-cta">Shop {f.title.toLowerCase()} <span aria-hidden="true">→</span></span>
              <div className="stall-items">
                {f.ads.map((ad) => (
                  <span key={ad.id} className="stall-item">
                    {ad.images[0] && <img src={ad.images[0]} alt="" loading="lazy" />}
                    <b>{formatPrice(ad.priceCents)}</b>
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
        <nav className="browse-line" aria-label="Browse the market">
          <span className="browse-label">Browse the market</span>
          <div className="cat-chips">
            {CATEGORIES.map((c) => <Link key={c.slug} href={`/category/${c.slug}`}>{c.name}</Link>)}
          </div>
        </nav>
      </section>

      {/* 4. Anúncios patrocinados: banner grande + cartões menores */}
      <section className="block sponsored-zone" aria-label="Sponsored">
        <SponsoredBanner ad={SPONSORED_ADS[0]} big />
        {SPONSORED_ADS.length > 1 && (
          <div className="sponsored-row">
            {SPONSORED_ADS.slice(1).map((ad) => <SponsoredBanner key={ad.title} ad={ad} />)}
          </div>
        )}
      </section>

      {/* Cupons das lojas */}
      {coupons.length > 0 && (
        <section className="block">
          <div className="section-head">
            <div>
              <span className="kicker">Save more</span>
              <h2>Coupons from local shops</h2>
              <p className="muted">Mention the code in the chat to get the discount.</p>
            </div>
          </div>
          <div className="coupons">
            {coupons.map((c) => (
              <Link key={c.id} href={`/store/${c.slug}`} className="coupon" style={{ "--store": c.color } as React.CSSProperties}>
                <span className="coupon-store">{c.name}</span>
                <strong>{c.couponText}</strong>
                <span className="coupon-code">{c.couponCode}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 5. Pódio dos mais bem avaliados */}
      <section className="block tops">
        <div className="section-head">
          <div>
            <span className="kicker">Five-star sellers</span>
            <h2>The podium</h2>
            <p className="muted">Verified sellers rated by customers with confirmed deals.</p>
          </div>
          <nav className="pills" aria-label="Segment">
            <Link href="/" aria-current={!segment ? "true" : undefined}>All</Link>
            {SEGMENTS.map((s) => (
              <Link key={s} href={`/?seg=${s}`} aria-current={segment === s ? "true" : undefined}>{CATEGORIES.find((c) => c.slug === s)?.name ?? s}</Link>
            ))}
          </nav>
        </div>
        {tops.length === 0 ? <p className="muted">No five-star sellers in this segment yet. <Link href="/seller/verify">Could it be you?</Link></p> : (
          <div className="podium" data-reveal>
            {podium.map((t) => {
              const place = t === first ? 1 : t === second ? 2 : 3;
              const { store, m } = t!;
              return (
                <Link key={store.id} href={`/store/${store.slug}`} className={`top-card place-${place}`}>
                  <span className="place">{place}</span>
                  <span className="top-logo" style={{ background: store.color }}>{store.logoUrl ? <img src={store.logoUrl} alt="" /> : store.name.slice(0, 2).toUpperCase()}</span>
                  <strong>{store.name}</strong>
                  <small className="muted">{CATEGORIES.find((c) => c.slug === store.segment)?.name ?? "Store"}</small>
                  <span className="rating"><span className="stars" aria-hidden="true">★</span><b data-count={m.avg} data-decimals="1">{m.avg.toFixed(1)}</b></span>
                  <div className="top-metrics">
                    <span><strong data-count={m.deals}>{m.deals}</strong><small>deals</small></span>
                    <span><strong data-count={m.reviews}>{m.reviews}</strong><small>reviews</small></span>
                    <span><strong data-count={m.recommend} data-suffix="%">{m.recommend}%</strong><small>recommend</small></span>
                  </div>
                  <span className="verified">✓ Verified seller</span>
                  <span className="step" aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        )}
        {rest.length > 0 && (
          <ol className="runners" start={4}>
            {rest.map(({ store, m }) => (
              <li key={store.id}><Link href={`/store/${store.slug}`}><strong>{store.name}</strong><span>★ {m.avg.toFixed(1)} · {m.deals} deals</span></Link></li>
            ))}
          </ol>
        )}
      </section>

      {/* 6. Como funciona + recibo antifraude */}
      <section className="how block" data-reveal>
        <div className="how-steps">
          <span className="kicker">How Kiosk works</span>
          <h2>Find it. Chat. Lock it in.</h2>
          <ol>
            <li><b>Find it near you.</b> Search thousands of things and local services from people around you.</li>
            <li><b>Chat in one place.</b> Ask questions, agree on price and pickup. Your chat is your evidence.</li>
            <li><b>Lock it in.</b> Create a receipt with an anti-fraud code. When both sides confirm, it counts towards the seller&apos;s rating.</li>
          </ol>
          <div className="cta-row">
            <Link href="/verify" className="btn-line">Check a receipt</Link>
            <Link href="/seller/verify" className="btn-text">How sellers get verified →</Link>
          </div>
        </div>
        <div className="mini-receipt" aria-hidden="true">
          <span className="mini-head">Sale receipt</span>
          <span className="mini-code">KSK-7Q4M-28XD</span>
          <dl>
            <dt>Item</dt><dd>Portrait photo shoot</dd>
            <dt>Agreed</dt><dd>$650.00</dd>
            <dt>Evidence</dt><dd>14 chat messages</dd>
            <dt>Buyer</dt><dd>✓ confirmed</dd>
            <dt>Seller</dt><dd>✓ confirmed</dd>
          </dl>
          <span className="stamp"><span className="stamp-k">K</span><span>Confirmed</span><small>by buyer &amp; seller</small></span>
        </div>
      </section>

      {/* 7. Grade grande */}
      <section className="block">
        <div className="section-head">
          <div>
            <span className="kicker">Just listed</span>
            <h2>More from the market</h2>
          </div>
          <Link href="/search" className="see-more">View all <span aria-hidden="true">→</span></Link>
        </div>
        <AdGrid ads={ads.slice(12).length ? ads.slice(12) : ads} saved={saved} />
      </section>

      {/* Ferramentas para vendedores */}
      <section className="block tools">
        <div className="section-head">
          <div>
            <span className="kicker">For sellers</span>
            <h2>Tools that sell for you</h2>
            <p className="muted">Free while Kiosk launches. Use them from any of your listings.</p>
          </div>
        </div>
        <div className="tool-grid">
          <div className="tool t-orange"><span className="tool-ico">★</span><h3>Boost a listing</h3><p>Show up first in search and in Featured picks for 7 days.</p></div>
          <div className="tool t-pink"><span className="tool-ico">⚡</span><h3>Flash deals</h3><p>Drop the price for 24 to 72 hours with a live countdown on the home page.</p></div>
          <div className="tool t-teal"><span className="tool-ico">%</span><h3>Store coupons</h3><p>Create a code like SAVE10. It shows on your store, your listings and here.</p></div>
          <div className="tool t-blue"><span className="tool-ico">♥</span><h3>Saved by buyers</h3><p>Buyers save what they like and come back. Your store page does the rest.</p></div>
          <div className="tool t-yellow"><span className="tool-ico">→</span><h3>Invite and earn a badge</h3><p>Bring 3 friends to Kiosk and get the Kiosk Ambassador badge.</p><Link href="/invite" className="btn-text">Get my invite link →</Link></div>
        </div>
      </section>

      {/* 8. Fechamento: vender */}
      <section className="closing block">
        <div>
          <span className="kicker kicker-light">Got stuff? Got skills?</span>
          <h2>Sell it this weekend.</h2>
          <p>Listing is free. Get verified once, open your own store page in your colours, and let buyers come to you.</p>
        </div>
        <div className="cta-row">
          <Link href="/sell" className="btn-accent btn-lg">Start selling</Link>
          <Link href="/seller/verify" className="btn-ghost btn-lg">Open a store</Link>
        </div>
      </section>
    </>
  );
}

function SponsoredBanner({ ad, big = false }: { ad: SponsoredAd; big?: boolean }) {
  return (
    <div className={`sponsored sponsored-${ad.theme}${big ? "" : " sponsored-small"}`}>
      <span className="sponsored-label">{ad.sponsor ? "Sponsored" : ad.eyebrow}{DEMO_ADS && " · example"}</span>
      <div className="sponsored-copy">
        {ad.sponsor && <span className="sponsored-brand">{ad.sponsor}</span>}
        <h2>{ad.title}</h2>
        <p>{ad.text}</p>
        <Link href={ad.href} className="btn-paper">{ad.cta}</Link>
      </div>
      <div className="sponsored-art" aria-hidden="true">
        {ad.image ? <img src={ad.image} alt="" /> : <span className="sponsored-mark">{ad.mark?.split("\n").map((l, i) => <span key={i}>{l}<br /></span>)}</span>}
      </div>
    </div>
  );
}
