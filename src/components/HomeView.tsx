import { FramedPhoto } from "./FramedPhoto";
import Link from "next/link";
import { db } from "@/lib/db";
import { FEATURED, CATEGORIES } from "@/lib/categories";
import { formatPrice } from "@/lib/format";
import { AdCard, AdGrid, withStore } from "@/components/AdCard";
import { topSellers } from "@/lib/ranking";
import { DEMO_ADS, SPONSORED_ADS, type SponsoredAd } from "@/lib/sponsored";
import { savedIds } from "@/lib/saved";
import { Countdown } from "@/components/Countdown";
import { getI18n } from "@/lib/i18n/server";
import { catLabel, type MessageKey, type T } from "@/lib/i18n/translate";
import { blend, type PreviewAd } from "@/lib/previewAds";

const SEGMENTS = ["services", "electronics", "home", "sports", "women"];
const TILE_COLOURS = ["#FF5A1F", "#FFC83D", "#00B3A4", "#FF2E63", "#2D6BFF", "#7B2FF7", "#FFE3D3", "#C9F2EC"];

/** Quantos anúncios do cliente entram na página inicial da prévia (um por vez entre os outros). */
const HOME_PREVIEW_ADS = 8;

/** Página inicial. `mine` só vem da prévia do cliente: os anúncios dele, ainda não publicados. */
export async function HomeView({ seg, mine = [] }: { seg?: string; mine?: PreviewAd[] }) {
  const { t } = await getI18n();
  const segment = SEGMENTS.includes(seg ?? "") ? seg : undefined;
  const now = new Date();
  const [found, featured, tops, adCount, sellerCount, flash, boosted, coupons, saved] = await Promise.all([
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
  const ads = blend(found, mine.slice(0, HOME_PREVIEW_ADS));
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
          <span className="kicker kicker-light">{t("home.kicker")}</span>
          <h1>{t("home.title1")} <span className="hl">{t("home.title2")}</span></h1>
          <p className="hero-sub">{t("home.sub")}</p>
          <form action="/search" className="hero-search" role="search">
            <input name="q" placeholder={t("home.searchPlaceholder")} aria-label={t("home.searchLabel")} />
            <button className="btn-accent">{t("home.searchBtn")}</button>
          </form>
          <dl className="hero-stats">
            <div><dt>{t("home.statListings")}</dt><dd data-count={adCount}>{adCount}</dd></div>
            <div><dt>{t("home.statSellers")}</dt><dd data-count={sellerCount}>{sellerCount}</dd></div>
            <div><dt>{t("home.statFees")}</dt><dd>$0</dd></div>
          </dl>
        </div>
        <div className="mosaic" aria-hidden="true">
          {columns.map((col, c) => (
            <div key={c} className={`mosaic-col m${c}`}>
              {[...col, ...col].map((src, i) => (
                <div key={i} className="mosaic-tile" style={{ background: TILE_COLOURS[(i + c * 3) % TILE_COLOURS.length] }}>
                  {src && <FramedPhoto src={src} />}
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* Faixa de confiança */}
      <ul className="perks" aria-label={t("home.perksLabel")}>
        <li><b>$0</b> {t("home.perk1")}</li>
        <li><b>✓</b> {t("home.perk2")}</li>
        <li><b>KSK</b> {t("home.perk3")}</li>
        <li><b>★</b> {t("home.perk4")}</li>
      </ul>

      {/* Ofertas relâmpago com contagem regressiva */}
      {flash.length > 0 && (
        <section className="block flash" id="deals">
          <div className="section-head">
            <div>
              <span className="kicker">{t("home.flashKicker")}</span>
              <h2>{t("home.flashTitle")}</h2>
            </div>
            {firstFlashEnd && <Countdown until={firstFlashEnd.toISOString()} label={t("home.flashNext")} />}
          </div>
          <div className="rail" tabIndex={0} aria-label={t("home.flashTitle")}>
            {flash.map((ad) => <AdCard key={ad.id} ad={ad} saved={saved.has(ad.id)} countdown />)}
          </div>
        </section>
      )}

      {/* Anúncios impulsionados */}
      {boosted.length > 0 && (
        <section className="block featured">
          <div className="section-head">
            <div>
              <span className="kicker">{t("home.boostKicker")}</span>
              <h2>{t("home.boostTitle")}</h2>
            </div>
            <Link href="/sell" className="see-more">{t("home.boostCta")} <span aria-hidden="true">→</span></Link>
          </div>
          <div className="rail" tabIndex={0} aria-label={t("home.boostTitle")}>
            {boosted.map((ad) => <AdCard key={ad.id} ad={ad} saved={saved.has(ad.id)} />)}
          </div>
        </section>
      )}

      {/* 2. Ofertas do dia */}
      <section className="block">
        <div className="section-head">
          <div>
            <span className="kicker">{t("home.todayKicker")}</span>
            <h2>{t("home.todayTitle")}</h2>
          </div>
          <Link href="/search" className="see-more">{t("home.seeEverything")} <span aria-hidden="true">→</span></Link>
        </div>
        {deals.length === 0 ? <p className="muted">{t("home.noListings")} <Link href="/sell">{t("home.beFirst")}</Link></p> : (
          <div className="rail" tabIndex={0} aria-label={t("home.todayTitle")}>
            {deals.map((ad) => <AdCard key={ad.id} ad={ad} saved={saved.has(ad.id)} />)}
          </div>
        )}
      </section>

      {/* 3. Categorias em destaque (cartões em retrato) + navegar em uma linha */}
      <section className="block">
        <div className="stalls">
          {featured.map((f, i) => (
            <Link key={f.slug} href={`/category/${f.slug}`} className={`stall stall-${i}`} style={{ background: f.bg }}>
              <span className="stall-sub">{t(`featured.${f.slug}.sub` as MessageKey)}</span>
              <h2>{t(`featured.${f.slug}.title` as MessageKey)}</h2>
              <span className="stall-cta">{t("home.shop", { name: t(`featured.${f.slug}.title` as MessageKey).toLowerCase() })} <span aria-hidden="true">→</span></span>
              <div className="stall-items">
                {f.ads.map((ad) => (
                  <span key={ad.id} className="stall-item">
                    {ad.images[0] && <img src={ad.images[0]} alt="" loading="lazy" />}
                    <b>{ad.kind === "SERVICE" && ad.priceCents === 0 ? t("card.quote") : formatPrice(ad.priceCents)}</b>
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
        <nav className="browse-line" aria-label={t("home.browseMarket")}>
          <span className="browse-label">{t("home.browseMarket")}</span>
          <div className="cat-chips">
            {CATEGORIES.map((c) => <Link key={c.slug} href={`/category/${c.slug}`}>{catLabel(t, c.slug, c.name)}</Link>)}
          </div>
        </nav>
      </section>

      {/* 4. Anúncios patrocinados: banner grande + cartões menores */}
      <section className="block sponsored-zone" aria-label={t("home.sponsored")}>
        <SponsoredBanner ad={SPONSORED_ADS[0]} big t={t} />
        {SPONSORED_ADS.length > 1 && (
          <div className="sponsored-row">
            {SPONSORED_ADS.slice(1).map((ad) => <SponsoredBanner key={ad.title} ad={ad} t={t} />)}
          </div>
        )}
      </section>

      {/* Cupons das lojas */}
      {coupons.length > 0 && (
        <section className="block">
          <div className="section-head">
            <div>
              <span className="kicker">{t("home.couponKicker")}</span>
              <h2>{t("home.couponTitle")}</h2>
              <p className="muted">{t("home.couponSub")}</p>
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
            <span className="kicker">{t("home.podiumKicker")}</span>
            <h2>{t("home.podiumTitle")}</h2>
            <p className="muted">{t("home.podiumSub")}</p>
          </div>
          <nav className="pills" aria-label={t("home.segment")}>
            <Link href="/" aria-current={!segment ? "true" : undefined}>{t("home.all")}</Link>
            {SEGMENTS.map((s) => (
              <Link key={s} href={`/?seg=${s}`} aria-current={segment === s ? "true" : undefined}>{catLabel(t, s)}</Link>
            ))}
          </nav>
        </div>
        {tops.length === 0 ? <p className="muted">{t("home.noTop")} <Link href="/seller/verify">{t("home.couldBeYou")}</Link></p> : (
          <div className="podium" data-reveal>
            {podium.map((top) => {
              const place = top === first ? 1 : top === second ? 2 : 3;
              const { store, m } = top!;
              return (
                <Link key={store.id} href={`/store/${store.slug}`} className={`top-card place-${place}`}>
                  <span className="place">{place}</span>
                  <span className="top-logo" style={{ background: store.color }}>{store.logoUrl ? <img src={store.logoUrl} alt="" /> : store.name.slice(0, 2).toUpperCase()}</span>
                  <strong>{store.name}</strong>
                  <small className="muted">{store.segment ? catLabel(t, store.segment) : t("home.store")}</small>
                  <span className="rating"><span className="stars" aria-hidden="true">★</span><b data-count={m.avg} data-decimals="1">{m.avg.toFixed(1)}</b></span>
                  <div className="top-metrics">
                    <span><strong data-count={m.deals}>{m.deals}</strong><small>{t("home.deals")}</small></span>
                    <span><strong data-count={m.reviews}>{m.reviews}</strong><small>{t("home.reviews")}</small></span>
                    <span><strong data-count={m.recommend} data-suffix="%">{m.recommend}%</strong><small>{t("home.recommend")}</small></span>
                  </div>
                  <span className="verified">{t("home.verifiedSeller")}</span>
                  <span className="step" aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        )}
        {rest.length > 0 && (
          <ol className="runners" start={4}>
            {rest.map(({ store, m }) => (
              <li key={store.id}><Link href={`/store/${store.slug}`}><strong>{store.name}</strong><span>★ {m.avg.toFixed(1)} · {m.deals} {t("home.deals")}</span></Link></li>
            ))}
          </ol>
        )}
      </section>

      {/* 6. Como funciona + recibo antifraude */}
      <section className="how block" data-reveal>
        <div className="how-steps">
          <span className="kicker">{t("home.howKicker")}</span>
          <h2>{t("home.howTitle")}</h2>
          <ol>
            <li><b>{t("home.how1t")}</b> {t("home.how1")}</li>
            <li><b>{t("home.how2t")}</b> {t("home.how2")}</li>
            <li><b>{t("home.how3t")}</b> {t("home.how3")}</li>
          </ol>
          <div className="cta-row">
            <Link href="/verify" className="btn-line">{t("home.checkReceipt")}</Link>
            <Link href="/seller/verify" className="btn-text">{t("home.howVerified")}</Link>
          </div>
        </div>
        <div className="mini-receipt" aria-hidden="true">
          <span className="mini-head">{t("home.receiptHead")}</span>
          <span className="mini-code">KSK-7Q4M-28XD</span>
          <dl>
            <dt>{t("home.receiptItem")}</dt><dd>{t("home.receiptItemVal")}</dd>
            <dt>{t("home.receiptAgreed")}</dt><dd>$650.00</dd>
            <dt>{t("home.receiptEvidence")}</dt><dd>{t("home.receiptEvidenceVal")}</dd>
            <dt>{t("home.receiptBuyer")}</dt><dd>{t("home.receiptConfirmed")}</dd>
            <dt>{t("home.receiptSeller")}</dt><dd>{t("home.receiptConfirmed")}</dd>
          </dl>
          <span className="stamp"><span className="stamp-k">K</span><span>{t("home.stampConfirmed")}</span><small>{t("home.stampBy")}</small></span>
        </div>
      </section>

      {/* 7. Grade grande */}
      <section className="block">
        <div className="section-head">
          <div>
            <span className="kicker">{t("home.justKicker")}</span>
            <h2>{t("home.justTitle")}</h2>
          </div>
          <Link href="/search" className="see-more">{t("home.viewAll")} <span aria-hidden="true">→</span></Link>
        </div>
        <AdGrid ads={ads.slice(12).length ? ads.slice(12) : ads} saved={saved} />
      </section>

      {/* Ferramentas para vendedores */}
      <section className="block tools">
        <div className="section-head">
          <div>
            <span className="kicker">{t("home.toolsKicker")}</span>
            <h2>{t("home.toolsTitle")}</h2>
            <p className="muted">{t("home.toolsSub")}</p>
          </div>
        </div>
        <div className="tool-grid">
          <div className="tool t-orange"><span className="tool-ico">★</span><h3>{t("home.tool1t")}</h3><p>{t("home.tool1")}</p></div>
          <div className="tool t-pink"><span className="tool-ico">⚡</span><h3>{t("home.tool2t")}</h3><p>{t("home.tool2")}</p></div>
          <div className="tool t-teal"><span className="tool-ico">%</span><h3>{t("home.tool3t")}</h3><p>{t("home.tool3")}</p></div>
          <div className="tool t-blue"><span className="tool-ico">♥</span><h3>{t("home.tool4t")}</h3><p>{t("home.tool4")}</p></div>
          <div className="tool t-yellow"><span className="tool-ico">→</span><h3>{t("home.tool5t")}</h3><p>{t("home.tool5")}</p><Link href="/invite" className="btn-text">{t("home.tool5cta")}</Link></div>
        </div>
      </section>

      {/* 8. Fechamento: vender */}
      <section className="closing block">
        <div>
          <span className="kicker kicker-light">{t("home.closeKicker")}</span>
          <h2>{t("home.closeTitle")}</h2>
          <p>{t("home.closeSub")}</p>
        </div>
        <div className="cta-row">
          <Link href="/sell" className="btn-accent btn-lg">{t("home.startSelling")}</Link>
          <Link href="/seller/verify" className="btn-ghost btn-lg">{t("home.openStore")}</Link>
        </div>
      </section>
    </>
  );
}

function SponsoredBanner({ ad, big = false, t }: { ad: SponsoredAd; big?: boolean; t: T }) {
  return (
    <div className={`sponsored sponsored-${ad.theme}${big ? "" : " sponsored-small"}`}>
      <span className="sponsored-label">{ad.sponsor ? t("home.sponsored") : ad.eyebrow}{DEMO_ADS && ` · ${t("home.example")}`}</span>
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
