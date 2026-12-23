import "./storefront.css";
import Link from "next/link";
import type { Ad, Store, VerificationStatus } from "@prisma/client";
import * as Ph from "@phosphor-icons/react/dist/ssr";
import type { Icon as PhIcon } from "@phosphor-icons/react";
import { storefrontFor, THEME_FONT_URL } from "@/lib/storefronts";
import { HeroSlides, type Slide } from "./HeroSlides";
import type { sellerMetrics } from "@/lib/ranking";
import { externalUrl, formatPrice } from "@/lib/format";
import { CATEGORIES } from "@/lib/categories";
import { Stars } from "@/components/Stars";
import { CustomerReviews } from "@/components/ReviewList";
import { AddListingCta } from "@/components/AddListingCta";

const SOCIALS = [["instagram", "Instagram"], ["facebook", "Facebook"], ["whatsapp", "WhatsApp"], ["tiktok", "TikTok"], ["youtube", "YouTube"], ["linkedin", "LinkedIn"]] as const;

/** Corta no fim de uma frase (ou palavra) para o texto do topo não terminar no meio. */
function shortText(t: string, max: number) {
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const dot = cut.lastIndexOf(". ");
  return dot > max * 0.5 ? cut.slice(0, dot + 1) : cut.slice(0, cut.lastIndexOf(" ")) + "…";
}

/** Minúsculas e sem acento: "feijao" acha "feijão". */
const plain = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Paisagem ao fundo de uma seção: fica parada e clarinha enquanto os cartões brancos passam por cima. */
const Scene = ({ img }: { img?: string }) => (img ? <span className="sf-scene" aria-hidden="true"><img src={img} alt="" loading="lazy" /></span> : null);

export type ViewStore = Pick<Store,
  "name" | "slug" | "description" | "segment" | "color" | "darkText" | "logoUrl" | "cardTagline" | "couponCode" | "couponText" |
  "website" | "instagram" | "facebook" | "whatsapp" | "tiktok" | "youtube" | "linkedin">;
export type ViewAd = Pick<Ad, "id" | "kind" | "title" | "description" | "priceCents" | "images" | "views">;

type Live = {
  userId: string;
  owner: boolean;
  verification?: VerificationStatus;
  metrics: NonNullable<ReturnType<Awaited<ReturnType<typeof sellerMetrics>>["get"]>>;
  ambassador: boolean;
};

/**
 * Visual da página da loja. Com `live`, é a loja publicada (/store/[slug]).
 * Sem `live`, é a prévia isolada do cliente (/preview/[token]): nenhum link leva ao resto do Kiosk.
 */
export function StoreView({ store, city, ads, sp, base, live }: {
  store: ViewStore; city: string | null; ads: ViewAd[]; sp: Record<string, string | string[] | undefined>; base: string; live?: Live;
}) {
  const tabParam = typeof sp.tab === "string" ? sp.tab : undefined;
  const sf = storefrontFor(store.segment, store.slug);
  const adHref = (id: string) => (live ? `/listing/${id}` : `${base}?item=${id}#item`);
  const price = (ad: ViewAd) => (!live && ad.priceCents === 0 ? "Ask for a quote" : formatPrice(ad.priceCents));
  const item = live ? undefined : ads.find((a) => a.id === sp.item);
  const q = typeof sp.q === "string" ? sp.q.trim().toLowerCase().slice(0, 40) : "";
  const services = ads.filter((a) => a.kind === "SERVICE");
  const products = ads.filter((a) => a.kind === "PRODUCT");
  const tab = tabParam === "products" || services.length === 0 ? "products" : "services";
  const tabList = tab === "services" ? services : products;
  const find = (term: string) => ads.filter((a) => plain(`${a.title} ${a.description}`).includes(plain(term)));
  const matches = q ? find(q) : [];
  // Um cartão por submenu; a foto é de um produto que ainda não apareceu em outro cartão.
  const tiles: { label: string; q: string; count: number; img: string }[] = [];
  for (const it of sf.tiles ? sf.menus.flatMap((mm) => mm.items) : []) {
    const found = find(it.q).filter((a) => a.images[0]);
    const pick = found.find((a) => !tiles.some((t) => t.img === a.images[0])) ?? found[0];
    if (pick) tiles.push({ label: it.label, q: it.q, count: found.length, img: pick.images[0] });
  }
  const filterHref = (term: string) => `${base}?q=${encodeURIComponent(term)}#catalogue`;
  const list = q ? matches : tabList;
  const activeSub = q ? sf.menus.flatMap((mm) => mm.items).find((i) => i.q === q) : undefined;
  const popular = [...ads].sort((a, b) => b.views - a.views).slice(0, 3);
  const heroImg = popular[0]?.images[0];
  const bandImg = sf.band.img ?? (popular[1] ?? popular[0])?.images[0];
  const fg = store.darkText ? "#1c1b1a" : "#ffffff";
  const segment = CATEGORIES.find((c) => c.slug === store.segment)?.name;
  const firstAd = ads[0];
  const owner = !!live?.owner;
  const verified = live?.verification === "APPROVED";
  const chatHref = live && firstAd ? `/listing/${firstAd.id}` : "#contact";
  const Icon = (n: string) => (Ph as unknown as Record<string, PhIcon>)[n] ?? Ph.Star;
  const theme = sf.theme;
  // Banner carrossel: fotos fixas da loja (se houver) e depois as fotos dos anúncios mais vistos.
  const slides: Slide[] = [];
  // No tema "market" as fotos dos anúncios são embalagens em fundo branco: o banner usa só as fotos da loja, se houver.
  const adSlides = theme === "market" && sf.heroSlides?.length ? [] : popular.concat(ads).filter((a) => a.images[0]).map((a) => ({ img: a.images[0], label: a.title, href: adHref(a.id) }));
  const fixedSlides = (sf.heroSlides ?? []).map(({ q: term, ...x }) => ({ ...x, href: term ? filterHref(term) : x.href }));
  for (const s of [...fixedSlides, ...adSlides]) {
    if (slides.length < 5 && !slides.some((x) => x.img === s.img)) slides.push(s);
  }
  const full = theme !== "classic" && slides.length > 0; // modelos com foto de ponta a ponta no topo
  const logo = store.logoUrl ? <img src={store.logoUrl} alt="" /> : <span>{store.name.slice(0, 2).toUpperCase()}</span>;

  const menu = (
          <nav className="sf-menu" aria-label={`${store.name} menu`}>
            <ul>
              <li><Link href={base}>Home</Link></li>
              {sf.menus.map((mm) => (
                <li key={mm.label} className="has-drop">
                  <Link href={`${base}#catalogue`}>{mm.label} <Ph.CaretDown size={12} weight="bold" /></Link>
                  <ul className="sf-drop">
                    {mm.items.map((it) => (
                      <li key={it.q}><Link href={`${base}?q=${encodeURIComponent(it.q)}#catalogue`}>{it.label}</Link></li>
                    ))}
                  </ul>
                </li>
              ))}
              <li><a href="#about">About</a></li>
              {live && <li><a href="#reviews">Reviews</a></li>}
              <li><a href="#contact">Contact</a></li>
            </ul>
          </nav>
  );

  return (
    <div className={`store sf sf-theme-${theme}`} id="top" style={(theme === "classic" ? { "--store": store.color, "--store-fg": fg } : {}) as React.CSSProperties}>
      {THEME_FONT_URL[theme] && <link rel="stylesheet" href={THEME_FONT_URL[theme]} precedence="default" />}
      {owner && (
        <div className="sf-owner">
          <span>This is your store page.</span>
          {verified && <Link href="/sell">+ Add a listing</Link>}
          <Link href="/store/settings">Customise page</Link>
          <Link href="/store/studio">Design Studio</Link>
        </div>
      )}

      <header className="sf-nav">
        <Link href={base} className="sf-brand">
          <span className="sf-brand-logo">{logo}</span>
          <span><b>{store.name}</b>{store.cardTagline && <small>{store.cardTagline}</small>}</span>
        </Link>
        <div className="sf-desk">{menu}</div>
        <details className="sf-burger">
          <summary aria-label="Store menu"><Ph.List size={22} /></summary>
          {menu}
        </details>
        <Link href={owner ? "/store/settings" : chatHref} className="sf-cta">{owner ? "Customise" : sf.cta}</Link>
      </header>

      <section className={`sf-hero${full ? " sf-hero-full" : ""}`}>
        {full && <HeroSlides slides={slides} />}
        <div className="sf-hero-text">
          <span className="sf-kicker">{sf.kicker}</span>
          <h1>{sf.headline}</h1>
          <p>{store.description ? shortText(store.description, 180) : sf.sub}</p>
          <div className="sf-hero-btns">
            <a href="#catalogue" className="sf-btn">Explore {sf.noun} <Ph.ArrowRight size={16} weight="bold" /></a>
            <a href="#contact" className="sf-btn-line">Contact us</a>
          </div>
          {(theme === "motor" || theme === "market") && (
            <form className="sf-search" action={`${base}#catalogue`}>
              <Ph.MagnifyingGlass size={18} />
              <input name="q" placeholder={`Search ${sf.noun}…`} aria-label={`Search ${sf.noun}`} />
              <button type="submit" className="sf-btn">Search</button>
            </form>
          )}
          <div className="sf-proof">
            {verified && <span className="sf-proof-badge"><Ph.SealCheck size={18} weight="fill" /> Verified seller</span>}
            {live && live.metrics.reviews > 0 && <a href="#reviews"><Stars avg={live.metrics.avg} count={live.metrics.reviews} /></a>}
            {live && <span><b>{live.metrics.deals}</b> confirmed deals</span>}
            {live?.ambassador && <span>🏅 Kiosk Ambassador</span>}
          </div>
        </div>
        {!full && <div className="sf-hero-media">
          <div className="sf-plate">{heroImg ? <img src={heroImg} alt="" /> : <span className="sf-plate-logo">{logo}</span>}</div>
        </div>}
      </section>

      <section className="sf-features" aria-label="Why choose us">
        <Scene img={sf.scenery?.features} />
        {sf.features.map((f) => {
          const I = Icon(f.icon);
          return <div key={f.label}><span className="sf-feat-icon"><I size={28} weight="duotone" /></span><b>{f.label}</b></div>;
        })}
      </section>

      {sf.brandWall && !q && (
        <section className="sf-brandwall" aria-label="Brands">
          <h2>{sf.brandWall.title}</h2>
          <ul>
            {sf.brandWall.logos.map((b) => {
              const logoImg = <img src={b.img} alt={b.name} loading="lazy" />;
              return <li key={b.name}>{find(b.name).length > 0 ? <Link href={filterHref(b.name.toLowerCase())}>{logoImg}</Link> : <span>{logoImg}</span>}</li>;
            })}
          </ul>
        </section>
      )}

      {store.couponCode && (
        <div className="coupon-banner">
          <span className="coupon-store">Store coupon</span>
          <strong>{store.couponText}</strong>
          <span className="coupon-code">{store.couponCode}</span>
          <small>Mention the code when you chat with {store.name}.</small>
        </div>
      )}

      {tiles.length > 0 && !q && (
        <section className="sf-tiles" aria-label="Shop by category">
          <Scene img={sf.scenery?.tiles} />
          <h2>Shop by category</h2>
          <div className="sf-tile-row">
            {tiles.map((t) => (
              <Link key={t.q} href={filterHref(t.q)} className="sf-tile">
                <img src={t.img} alt="" loading="lazy" />
                <b>{t.label}</b>
                <small>{t.count} {t.count === 1 ? "product" : "products"}</small>
              </Link>
            ))}
          </div>
        </section>
      )}

      {popular.length > 0 && !q && (
        <section className="sf-popular">
          <span className="sf-kicker sf-center">{popular[0].views > 0 ? "Our popular" : "Featured"} {sf.noun}</span>
          <span className="sf-rule" aria-hidden="true" />
          <div className="sf-pop-grid">
            {popular.map((ad) => (
              <Link key={ad.id} href={adHref(ad.id)} className="sf-pop">
                <div className="sf-pop-img">{ad.images[0] ? <img src={ad.images[0]} alt="" /> : <span>No photo</span>}</div>
                <div className="sf-pop-body"><b>{ad.title}</b><span className="sf-pop-go"><Ph.ArrowRight size={14} weight="bold" /></span></div>
                <small>{price(ad)}</small>
              </Link>
            ))}
          </div>
        </section>
      )}

      {sf.occasions && !q && (
        <section className="sf-occasions" aria-label="Ideas">
          <h2>Cook something Brazilian</h2>
          <div className="sf-occ-grid">
            {sf.occasions.map((o) => (
              <Link key={o.q} href={filterHref(o.q)} className="sf-occ">
                <img src={o.img} alt="" loading="lazy" />
                <b>{o.title}</b>
                <span>{o.text}</span>
                <em>See what you need <Ph.ArrowRight size={14} weight="bold" /></em>
              </Link>
            ))}
          </div>
        </section>
      )}

      {item && (
        <section id="item" className="sf-about sf-item">
          <div className="sf-item-photos">{item.images.map((src) => <img key={src} src={src} alt="" />)}</div>
          <div>
            <h2>{item.title}</h2>
            <p><b>{price(item)}</b></p>
            <p style={{ whiteSpace: "pre-line" }}>{item.description}</p>
            <Link href={`${base}#catalogue`} className="sf-btn-line">Back to all {sf.noun}</Link>
          </div>
        </section>
      )}

      <section id="catalogue" className="sf-catalogue">
        <Scene img={sf.scenery?.catalogue} />
        <div className="sf-cat-head">
          <h2>{activeSub ? activeSub.label : q ? `“${q}”` : `All ${sf.noun}`}</h2>
          <div className="sf-chips">
            <Link href={`${base}#catalogue`} className={!q ? "on" : ""}>All</Link>
            {sf.menus.flatMap((mm) => mm.items).map((it) => (
              <Link key={it.q} href={`${base}?q=${encodeURIComponent(it.q)}#catalogue`} className={q === it.q ? "on" : ""}>{it.label}</Link>
            ))}
          </div>
          {sf.brands && (
            <div className="sf-brands">
              <span>Brands</span>
              {sf.brands.filter((b) => find(b.toLowerCase()).length > 0).map((b) => (
                <Link key={b} href={filterHref(b.toLowerCase())} className={q === b.toLowerCase() ? "on" : ""}>{b}</Link>
              ))}
            </div>
          )}
        </div>
        {!q && (
          <div className="tabs" role="tablist">
            {services.length > 0 && <Link href={`${base}?tab=services#catalogue`} role="tab" aria-selected={tab === "services"}>Services ({services.length})</Link>}
            <Link href={`${base}?tab=products#catalogue`} role="tab" aria-selected={tab === "products"}>Products ({products.length})</Link>
          </div>
        )}
        <div className="grid">
          {list.map((ad) => (
            <Link key={ad.id} href={adHref(ad.id)} className="card">
              <div className="card-img">
                {ad.images[0] ? <img src={ad.images[0]} alt="" loading="lazy" /> : <span>No photo</span>}
                <span className="price-tag"><span className="price-tag-hole" aria-hidden="true" />{price(ad)}</span>
              </div>
              <div className="card-body"><span className="card-title">{ad.title}</span><small className="card-city">{ad.images.length} {ad.images.length === 1 ? "photo" : "photos"}</small></div>
            </Link>
          ))}
        </div>
        {list.length === 0 && <p className="muted">{q ? `Nothing in ${activeSub?.label ?? "this section"} right now. ${live ? `Ask ${store.name} in the chat, they may have it.` : ""}` : "Nothing here yet."}</p>}
        {owner && <AddListingCta status={live?.verification} count={ads.length} />}
      </section>

      <section className="sf-band">
        <div>
          <span className="sf-kicker">{sf.band.kicker}</span>
          <h2>{sf.band.title.split("\n").map((l, i) => <span key={i}>{l}<br /></span>)}</h2>
          <Link href={chatHref} className="sf-btn">{sf.band.button} <Ph.ArrowRight size={16} weight="bold" /></Link>
        </div>
        <div className="sf-band-media">
          {bandImg ? <img src={bandImg} alt="" /> : <span className="sf-plate-logo">{logo}</span>}
          <span className="sf-band-badge"><Ph.SealCheck size={22} weight="fill" /><span>{sf.band.badge.split("\n").map((l, i) => <span key={i}>{l}<br /></span>)}</span></span>
        </div>
      </section>

      <section id="about" className="sf-about">
        <div>
          <span className="sf-kicker">About us</span>
          <h2>{store.name}</h2>
          <p>{store.description || `${store.name} is a ${segment ? segment.toLowerCase() + " " : ""}business on Kiosk. Message us any time through the Kiosk chat.`}</p>
        </div>
        <div id="contact" className="sf-reach">
          <h3>Contact</h3>
          {live ? (
            <>
              <Link href={chatHref} className="sf-btn"><Ph.ChatsCircle size={18} weight="fill" /> Chat on Kiosk</Link>
              <Link href={`${base}/card`} className="sf-btn-line">Business card</Link>
            </>
          ) : (
            <small className="muted">Your customers will be able to chat with you here once the store is live.</small>
          )}
          {store.website && <a href={externalUrl(store.website)!} target="_blank" rel="noopener noreferrer" className="sf-btn-line">Official website</a>}
          <nav className="socials" aria-label="Social media">
            {SOCIALS.filter(([k]) => store[k]).map(([k, label]) => (
              <a key={k} href={externalUrl(store[k])!} target="_blank" rel="noopener noreferrer"><span className="dot" />{label}</a>
            ))}
          </nav>
          {city && <small className="muted"><Ph.MapPin size={14} /> {city}</small>}
        </div>
      </section>

      {!owner && <Link href={chatHref} className="sf-btn sf-sticky-cta"><Ph.ChatsCircle size={18} weight="fill" /> {sf.cta}</Link>}

      {live && (
        <div className="box" style={{ marginTop: 32 }}>
          <CustomerReviews sellerId={live.userId} basePath={base} searchParams={sp} />
        </div>
      )}
      {live && !owner && (
        <p className="muted" style={{ fontSize: 13, marginTop: 24 }}>
          Store names, logos and business cards are published by the seller. Something wrong or copied from your brand?{" "}
          <Link href={`/report?store=${store.slug}`}>Report this store</Link>
        </p>
      )}
    </div>
  );
}
