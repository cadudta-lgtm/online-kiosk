import "./storefront.css";
import "./glow.css";
import "./backdrop.css";
import "./world.css";
import Link from "next/link";
import type { Ad, Store, VerificationStatus } from "@prisma/client";
import * as Ph from "@phosphor-icons/react/dist/ssr";
import type { Icon as PhIcon } from "@phosphor-icons/react";
import { storefrontFor, fontUrl } from "@/lib/storefronts";
import { AcademyHero, ClassMosaic, Cut, WeekNumbers, WordWall, readableOnBlack, sportOf } from "./AcademySections";
import { Channels, Steps, Timetable, weekOf } from "./TypeSections";
import { Brands, Faq, Finder, GlowBand, GlowCatalogue, GlowItem, Lookbook, Offers, Visit } from "./GlowSections";
import { BrasaView } from "./BrasaView";
import { RodizioView } from "./RodizioView";
import { Compare, Photos, Recipes, Stockists } from "./TradeSections";
import { Delivery, Dishes, Trade, WorldCatalogue, WorldItem } from "./WorldSections";
import { CountryStage } from "./CountryStage";
import { OrderBox } from "./OrderBox";
import { PlacesMap } from "./PlacesMap";
import { ParadeView } from "./ParadeView";
import { PriceLink, PricesPage } from "./PricesPage";
import { SpaView } from "./SpaView";
import { HeroSlides, type Slide } from "./HeroSlides";
import type { sellerMetrics } from "@/lib/ranking";
import { framing, productLines } from "@/lib/productLines";
import { externalUrl, formatPrice } from "@/lib/format";
import { spaItems, spaPrices, withAdPrices } from "@/lib/spas";
import { STORE_SEGMENTS } from "@/lib/categories";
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

export type Live = {
  userId: string;
  owner: boolean;
  verification?: VerificationStatus;
  metrics: NonNullable<ReturnType<Awaited<ReturnType<typeof sellerMetrics>>["get"]>>;
  ambassador: boolean;
};

/**
 * Visual da página da loja. Com `live`, é a loja publicada (/store/[slug]).
 * Sem `live`, é a prévia isolada do cliente (/preview/[token]): nenhum link leva ao resto do Kiosk.
 * Regra do Carlos (23/dez/2026): a primeira página não mostra preço nenhum. Os preços ficam em `view="prices"` (base + /prices).
 */
export function StoreView({ store, city, ads, sp, base, live, view }: {
  store: ViewStore; city: string | null; ads: ViewAd[]; sp: Record<string, string | string[] | undefined>; base: string; live?: Live; view?: "prices";
}) {
  const tabParam = typeof sp.tab === "string" ? sp.tab : undefined;
  const sf = storefrontFor(store.segment, store.slug);
  // Tipos "ownWords": menus e filtros só com o que a loja tem.
  const has = (term: string) => ads.some((a) => plain(`${a.title} ${a.description}`).includes(plain(term)));
  const menus = sf.ownWords ? sf.menus.map((mm) => ({ ...mm, items: mm.items.filter((it) => has(it.q)) })).filter((mm) => mm.items.length > 0) : sf.menus;
  const academy = sf.theme === "academy";
  const glow = sf.theme === "glow";
  const world = sf.theme === "world";
  const countries = sf.countries ?? [];
  const week = academy ? weekOf(ads) : [];
  const heading = (sf.ownWords && store.cardTagline) || sf.headline;
  const adHref = (id: string) => (live ? `/listing/${id}` : `${base}?item=${id}#item`);
  const price = (ad: ViewAd) => (academy && ad.kind === "SERVICE" ? (ad.priceCents === 0 ? "Ask about fees" : `From ${formatPrice(ad.priceCents)}`) : (!live || sf.ownWords) && ad.priceCents === 0 ? (sf.ownWords ? "Ask for the price" : "Ask for a quote") : formatPrice(ad.priceCents));
  const onPrices = view === "prices";
  const home = onPrices ? base : ""; // na página de preços, as âncoras voltam para a primeira página
  const pricesHref = ads.some((a) => a.priceCents > 0) || sf.priceGroups || sf.bowlCost ? `${base}/prices` : undefined;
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
  for (const it of sf.tiles ? menus.flatMap((mm) => mm.items) : []) {
    const found = find(it.q).filter((a) => a.images[0]);
    const pick = it.img ? found[0] : found.find((a) => !tiles.some((t) => t.img === a.images[0])) ?? found[0];
    if (pick) tiles.push({ label: it.label, q: it.q, count: found.length, img: it.img ?? pick.images[0] });
  }
  const filterHref = (term: string) => `${base}?q=${encodeURIComponent(term)}#catalogue`;
  const list = q ? matches : tabList;
  const activeSub = q ? menus.flatMap((mm) => mm.items).find((i) => i.q === q) : undefined;
  const popular = [...ads].sort((a, b) => b.views - a.views).slice(0, 3);
  const heroImg = popular[0]?.images[0];
  const worn = ads.filter((a) => a.images.length > 1); // tema glow: a primeira foto é a de quem usa o produto
  const bandImg = sf.band.img ?? ((sf.theme === "glow" && (worn[1] ?? worn[0])) || (popular[1] ?? popular[0]))?.images[0];
  const fg = store.darkText ? "#1c1b1a" : "#ffffff";
  const segment = STORE_SEGMENTS.find((c) => c.slug === store.segment)?.name;
  const firstAd = (academy && ads.find((a) => /trial/i.test(a.title))) || ads[0];
  const owner = !!live?.owner;
  const verified = live?.verification === "APPROVED";
  const chatHref = sf.spa && onPrices ? `${base}?page=book` : live && firstAd ? `/listing/${firstAd.id}` : `${home}#contact`;
  const Icon = (n: string) => (Ph as unknown as Record<string, PhIcon>)[n] ?? Ph.Star;
  const theme = sf.theme;
  // Banner carrossel: fotos fixas da loja (se houver) e depois as fotos dos anúncios mais vistos.
  const slides: Slide[] = [];
  // No tema "market" as fotos dos anúncios são embalagens em fundo branco: o banner usa só as fotos da loja, se houver.
  // No tema "glow" entram as fotos de campanha marcadas com a cor do fundo (ver framing); sem nenhuma, valem as dos anúncios.
  const campaign: Slide[] = glow ? ads.flatMap((a) => {
    const f = a.images[0] ? framing(a.images[0]) : undefined;
    return f?.bg || f?.mpos ? [{ img: f.url, label: a.title, href: adHref(a.id), pos: f.pos, mpos: f.mpos, bg: f.bg }] : [];
  }) : [];
  const adSlides = glow && (campaign.length || sf.heroSlides?.length) ? campaign : theme === "market" && sf.heroSlides?.length ? [] : popular.concat(ads).filter((a) => a.images[0]).map((a) => ({ img: a.images[0], label: a.title, href: adHref(a.id) }));
  const fixedSlides = (sf.heroSlides ?? []).map(({ q: term, ...x }) => ({ ...x, href: term ? filterHref(term) : x.href }));
  for (const s of [...fixedSlides, ...adSlides]) {
    if (slides.length < 5 && !slides.some((x) => x.img === s.img)) slides.push(s);
  }
  const full = theme !== "classic" && slides.length > 0; // modelos com foto de ponta a ponta no topo
  const frame = world && store.logoUrl && sf.logoFrame?.src === store.logoUrl ? sf.logoFrame : undefined;
  const wideLogo = !!sf.wideLogo && !!store.logoUrl;
  const logo = store.logoUrl ? <img src={store.logoUrl} alt={wideLogo ? store.name : ""} /> : <span>{store.name.slice(0, 2).toUpperCase()}</span>;

  if (sf.theme === "rodizio" && sf.house?.rodizio) return <RodizioView store={store} sf={sf} house={sf.house} r={sf.house.rodizio} ads={ads} item={item} city={city} heading={heading} chat={chatHref} base={base} sp={sp} live={live} socials={SOCIALS} prices={pricesHref} onPrices={onPrices} />;
  if (sf.theme === "parade" && sf.troupe && !onPrices) return <ParadeView store={store} sf={sf} troupe={sf.troupe} ads={ads} heading={heading} chat={chatHref} base={base} sp={sp} live={live} socials={SOCIALS} pricesHref={pricesHref} />;
  if (sf.theme === "brasa" && sf.house) return <BrasaView store={store} sf={sf} house={sf.house} ads={ads} item={item} city={city} heading={heading} chat={chatHref} base={base} sp={sp} live={live} socials={SOCIALS} prices={pricesHref} onPrices={onPrices} />;

  const proof = (
    <div className="sf-proof">
      {verified && <span className="sf-proof-badge"><Ph.SealCheck size={18} weight="fill" /> Verified seller</span>}
      {live && live.metrics.reviews > 0 && <a href="#reviews"><Stars avg={live.metrics.avg} count={live.metrics.reviews} /></a>}
      {live && (!(academy || sf.backdrop) || live.metrics.deals > 0) && <span><b>{live.metrics.deals}</b> confirmed deals</span>}
      {live?.ambassador && <span>🏅 Kiosk Ambassador</span>}
    </div>
  );
  // Academia: palavra da capa e fotos das aulas, uma de cada.
  const word = academy ? sportOf([store.name, store.cardTagline, store.description, ...ads.map((a) => a.title)]) : "";
  const photos = [...new Set([...(sf.heroSlides ?? []).map((x) => x.img), ...ads.flatMap((a) => a.images.slice(0, 1)), ...ads.flatMap((a) => a.images.slice(1))])];

  const menu = (
          <nav className="sf-menu" aria-label={`${store.name} menu`}>
            <ul>
              <li><Link href={base}>Home</Link></li>
              {menus.map((mm) => (
                <li key={mm.label} className="has-drop">
                  <Link href={`${base}#catalogue`}>{mm.label} <Ph.CaretDown size={12} weight="bold" /></Link>
                  <ul className="sf-drop">
                    {mm.items.map((it) => (
                      <li key={it.q}><Link href={`${base}?q=${encodeURIComponent(it.q)}#catalogue`}>{it.label}</Link></li>
                    ))}
                  </ul>
                </li>
              ))}
              {pricesHref && <li><Link href={pricesHref} aria-current={onPrices ? "page" : undefined}>Prices</Link></li>}
              {sf.places && <li><Link href={`${base}#where-to-buy`}>Where to buy</Link></li>}
              {week.length > 0 && <li><Link href={`${base}#timetable`}>Timetable</Link></li>}
              <li><a href={`${home}#about`}>About</a></li>
              {live && <li><a href={`${home}#reviews`}>Reviews</a></li>}
              <li><a href={`${home}#contact`}>Contact</a></li>
            </ul>
          </nav>
  );

  // Tema "orchid": página própria, com uma vista por área (?page=). A de preços é a compartilhada, com a lista do salão; o preço do anúncio manda.
  const spa = sf.spa && withAdPrices(sf.spa, ads);
  const listed = new Set(spa && spaItems(spa).map((x) => x.ad));
  const others = spa ? ads.filter((a) => !listed.has(a.title)) : ads;
  if (spa && !onPrices) return <SpaView store={store} sf={sf} spa={spa} extra={others} chat={chatHref} base={base} prices={pricesHref ?? base} sp={sp} live={live} socials={SOCIALS} />;

  return (
    <div className={`store sf sf-theme-${theme}${sf.ownWords ? " sf-own" : ""}${sf.logoColors ? " sf-lc" : ""}${sf.backdrop ? " sf-drop-bg" : ""}${onPrices ? " sf-prices" : ""}`} id="top" style={({ ...(theme === "classic" || sf.ownWords ? { "--store": store.color, "--store-fg": fg, "--store-text": academy ? readableOnBlack(store.color) : store.darkText ? "#12161c" : store.color } : {}), ...(sf.pattern ? { "--pattern": `url("${sf.pattern}")` } : {}), ...(sf.logoColors ? { "--logo": sf.logoColors.main, ...(sf.logoColors.second ? { "--logo2": sf.logoColors.second } : {}), ...(sf.logoColors.sun ? { "--sun": sf.logoColors.sun } : {}) } : {}), ...(sf.backdrop ? { "--bd": `url("${sf.backdrop.img}")`, "--bd-sm": `url("${sf.backdrop.sm}")`, "--bd-color": sf.backdrop.color } : {}), ...(sf.font ? { "--mk-head": `"${sf.font}", sans-serif`, "--mk-body": `"${sf.font}", sans-serif` } : {}) }) as React.CSSProperties}>
      {fontUrl(sf) && <link rel="stylesheet" href={fontUrl(sf)} precedence="default" />}
      {sf.backdrop && <div className="sf-backdrop" aria-hidden="true" />}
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
          {frame ? (
            <span className="wd-logo" style={{ aspectRatio: `${frame.w} / ${frame.h}` }}>
              <img src={frame.src} alt={store.name} style={{ width: `${(frame.size / frame.w) * 100}%`, left: `${(-frame.x / frame.w) * 100}%`, top: `${(-frame.y / frame.h) * 100}%` }} />
            </span>
          ) : (!world || store.logoUrl) && <span className={`sf-brand-logo${wideLogo ? " wide" : ""}`}>{logo}</span>}
          {!frame && <span>{!wideLogo && <b>{store.name}</b>}{store.cardTagline && heading !== store.cardTagline && <small>{store.cardTagline}</small>}</span>}
        </Link>
        <div className="sf-desk">{menu}</div>
        <details className="sf-burger">
          <summary aria-label="Store menu"><Ph.List size={22} /></summary>
          {menu}
        </details>
        <Link href={owner ? "/store/settings" : chatHref} className="sf-cta">{owner ? "Customise" : sf.cta}</Link>
      </header>

      {onPrices ? (
        <PricesPage ads={others} sf={spa ? { ...sf, priceGroups: spaPrices(spa) } : sf} shop={store.slug} price={price} href={adHref} home={base} chat={chatHref} />
      ) : (
      <>
      {academy ? (
        <AcademyHero word={word} kicker={`${sf.kicker}${city ? ` in ${city}` : ""}`} title={heading} text={store.description ? shortText(store.description, 180) : sf.sub} photo={photos[0]}>
          <div className="sf-hero-btns">
            <Link href={chatHref} className="sf-btn">{sf.cta} <Ph.ArrowRight size={16} weight="bold" /></Link>
            <Link href={week.length > 0 ? `${base}#timetable` : "#catalogue"} className="sf-btn-line">{week.length > 0 ? "See the timetable" : "See our classes"}</Link>
          </div>
          {proof}
        </AcademyHero>
      ) : world ? (
        <CountryStage countries={countries.flatMap((c) => (c.stage ? [{ ...c.stage, name: c.name, flag: c.flag, found: find(`from: ${c.name}`) }] : [])).filter((c) => c.found.length > 0).map(({ found, ...c }) => ({
          ...c, href: filterHref(`from: ${c.name.toLowerCase()}`),
          items: found.filter((a) => a.images[0]).slice(0, 3).map((a) => ({ title: a.title, img: a.images[0], href: adHref(a.id) })),
        }))}>
          <h1>{heading}</h1>
          <p>{sf.kicker}</p>
          <div className="sf-hero-btns"><a href="#catalogue" className="sf-btn">Shop all {sf.noun} <Ph.ArrowDown size={16} weight="bold" /></a></div>
          {live && proof}
        </CountryStage>
      ) : (
      <section className={`sf-hero${full ? " sf-hero-full" : ""}`}>
        {full && <HeroSlides slides={slides} />}
        <div className="sf-hero-text">
          <span className="sf-kicker">{sf.kicker}{sf.ownWords && city ? ` in ${city}` : ""}</span>
          <h1>{heading}</h1>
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
          {proof}
        </div>
        {!full && <div className="sf-hero-media">
          <div className="sf-plate">{heroImg ? <img src={heroImg} alt="" /> : <span className="sf-plate-logo">{logo}</span>}</div>
        </div>}
      </section>
      )}

      {!academy && !glow && !world && <section className="sf-features" aria-label="Why choose us">
        <Scene img={sf.scenery?.features} />
        {sf.features.map((f) => {
          const I = Icon(f.icon);
          return <div key={f.label}><span className="sf-feat-icon"><I size={28} weight="duotone" /></span><b>{f.label}</b></div>;
        })}
      </section>}

      {sf.brandWall && !q && (
        <section className="sf-brandwall" aria-label="Brands">
          <h2>{sf.brandWall.title}</h2>
          <ul>
            {sf.brandWall.logos.map((b) => {
              const logoImg = <img src={b.img} alt={b.name} loading="lazy" />;
              return <li key={b.name} className={b.dark ? "dark" : undefined}>{find(b.name).length > 0 ? <Link href={filterHref(b.name.toLowerCase())}>{logoImg}</Link> : <span>{logoImg}</span>}</li>;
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

      {popular.length > 0 && !q && !academy && !glow && !world && !sf.backdrop && (
        <section className="sf-popular">
          <span className="sf-kicker sf-center">{popular[0].views > 0 ? "Our popular" : "Featured"} {sf.noun}</span>
          <span className="sf-rule" aria-hidden="true" />
          <div className="sf-pop-grid">
            {popular.map((ad) => (
              <Link key={ad.id} href={adHref(ad.id)} className="sf-pop">
                <div className="sf-pop-img">{ad.images[0] ? <img src={ad.images[0]} alt="" /> : <span>No photo</span>}</div>
                <div className="sf-pop-body"><b>{ad.title}</b><span className="sf-pop-go"><Ph.ArrowRight size={14} weight="bold" /></span></div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {sf.occasions && !q && (
        <section className="sf-occasions" aria-label="Ideas">
          <h2>{sf.occasionsTitle ?? "Cook something Brazilian"}</h2>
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

      {sf.origin && !q && <Photos p={sf.origin} id="origin" />}
      {sf.compare && !q && <Compare c={sf.compare} ads={ads} href={adHref} fallback={chatHref} />}
      {sf.gallery && !q && <Photos p={sf.gallery} id="gallery" />}
      {sf.recipes && !q && <Recipes r={sf.recipes} />}
      {sf.channels && !sf.backdrop && !q && <Channels c={sf.channels} href={chatHref} icon={Icon} />}

      {glow && !q && (
        <>
          {sf.finder && <Finder f={sf.finder} icon={Icon} href={filterHref} has={has} />}
          {sf.lookbook && <Lookbook ads={ads} href={adHref} {...sf.lookbook} />}
          <Offers ads={ads} href={adHref} all={pricesHref ?? filterHref("was:")} />
          <Brands ads={ads} href={filterHref} notes={sf.brandNotes} />
        </>
      )}
      {glow && item && <GlowItem ad={item} chat={chatHref} cta={sf.cta} back={`${base}#catalogue`} />}
      {glow && (
        <GlowCatalogue
          list={q ? matches : ads} q={q} base={base} href={{ ad: adHref, q: filterHref }} prices={pricesHref}
          title={activeSub?.label ?? sf.finder?.items.find((i) => i.q === q)?.label ?? (q === "was:" ? "On offer" : q ? ads.map((a) => productLines(a.description).brand).find((b) => b?.toLowerCase() === q) ?? `“${q}”` : "All products")}
          chips={menus.flatMap((mm) => mm.items)}
          empty={q ? `Nothing here right now. ${live ? `Ask ${store.name} in the chat, they may have it.` : ""}` : "Nothing here yet."}
        >
          {owner && <AddListingCta status={live?.verification} count={ads.length} />}
        </GlowCatalogue>
      )}
      {world && item && <WorldItem ad={item} price={price(item)} shop={store.slug} back={`${base}#catalogue`} countries={countries} box={!!sf.box} />}
      {world && (
        <WorldCatalogue
          ads={q ? matches : ads} all={ads.length} q={q} base={base} href={{ ad: adHref, q: filterHref }} shop={store.slug} prices={pricesHref} box={!!sf.box} countries={countries}
          title={activeSub?.label ?? (q ? `“${q}”` : "On the shelf")} kinds={menus.flatMap((mm) => mm.items)}
          empty={`Nothing here right now.${live ? ` Ask ${store.name} in the chat, they may have it.` : ""}`}
        >
          {owner && <AddListingCta status={live?.verification} count={ads.length} />}
        </WorldCatalogue>
      )}
      {world && !q && (
        <>
          {sf.dishes && <Dishes dishes={sf.dishes} ads={ads} shop={store.slug} href={adHref} box={!!sf.box} />}
          {sf.delivery && <Delivery d={sf.delivery} />}
          {sf.places && <PlacesMap p={sf.places} />}
          <Trade band={sf.band} href={chatHref} />
        </>
      )}
      {item && !glow && !world && (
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

      {!glow && !world && <section id="catalogue" className="sf-catalogue">
        <Scene img={sf.scenery?.catalogue} />
        <div className="sf-cat-head">
          <h2>{activeSub ? activeSub.label : q ? `“${q}”` : academy ? "Our classes" : `All ${sf.noun}`}</h2>
          <PriceLink href={pricesHref} />
          <div className="sf-chips">
            <Link href={`${base}#catalogue`} className={!q ? "on" : ""}>All</Link>
            {menus.flatMap((mm) => mm.items).map((it) => (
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
        {!q && (!academy || (services.length > 0 && products.length > 0)) && (
          <div className="tabs" role="tablist">
            {services.length > 0 && <Link href={`${base}?tab=services#catalogue`} role="tab" aria-selected={tab === "services"}>{academy ? "Classes" : "Services"} ({services.length})</Link>}
            <Link href={`${base}?tab=products#catalogue`} role="tab" aria-selected={tab === "products"}>Products ({products.length})</Link>
          </div>
        )}
        {academy && <ClassMosaic ads={list.filter((a) => a.kind === "SERVICE")} href={adHref} />}
        <div className="grid">
          {list.filter((a) => !academy || a.kind !== "SERVICE").map((ad) => (
            <Link key={ad.id} href={adHref(ad.id)} className="card">
              <div className="card-img">
                {ad.images[0] ? <img src={ad.images[0]} alt="" loading="lazy" /> : <span>No photo</span>}
              </div>
              <div className="card-body"><span className="card-title">{ad.title}</span><small className="card-city">{ad.images.length} {ad.images.length === 1 ? "photo" : "photos"}</small></div>
            </Link>
          ))}
        </div>
        {list.length === 0 && <p className="muted">{q ? `Nothing in ${activeSub?.label ?? "this section"} right now. ${live ? `Ask ${store.name} in the chat, they may have it.` : ""}` : "Nothing here yet."}</p>}
        {owner && <AddListingCta status={live?.verification} count={ads.length} />}
      </section>}

      {academy && !q && (week.length > 0 || owner) && <Timetable week={week} href={adHref} owner={owner} />}
      {academy && !q && <WeekNumbers week={week} photo={photos[3] ?? photos[2]} />}
      {sf.steps && !q && <Steps s={sf.steps} />}
      {sf.stockists && !q && <Stockists s={sf.stockists} />}

      {glow && <GlowBand band={sf.band} src={ads.filter((a) => a.images.length > 1).map((a) => a.images[0])[1]} href={chatHref} />}
      {glow && (
        <section className="sf-features" aria-label="Why choose us">
          {sf.features.map((f) => {
            const I = Icon(f.icon);
            return <div key={f.label}><span className="sf-feat-icon"><I size={28} /></span><b>{f.label}</b></div>;
          })}
        </section>
      )}
      {sf.faq && !q && <Faq items={sf.faq} />}

      {!glow && !world && <section className="sf-band">
        <div>
          <span className="sf-kicker">{sf.band.kicker}</span>
          <h2>{sf.band.title.split("\n").map((l, i) => <span key={i}>{l}<br /></span>)}</h2>
          <Link href={chatHref} className="sf-btn">{sf.band.button} <Ph.ArrowRight size={16} weight="bold" /></Link>
        </div>
        <div className="sf-band-media">
          {bandImg ? <img src={bandImg} alt="" /> : <span className="sf-plate-logo">{logo}</span>}
          {academy && <Cut>{word}</Cut>}
          <span className="sf-band-badge"><Ph.SealCheck size={22} weight="fill" /><span>{sf.band.badge.split("\n").map((l, i) => <span key={i}>{l}<br /></span>)}</span></span>
        </div>
      </section>}

      <section id="about" className="sf-about">
        {academy && <WordWall word={word} />}
        <div>
          <span className="sf-kicker">About us</span>
          <h2>{store.name}</h2>
          <p>{store.description || `${store.name} is a ${segment ? segment.toLowerCase() + " " : ""}business on Kiosk. Message us any time through the Kiosk chat.`}</p>
          {sf.visit && <Visit v={sf.visit} />}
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
      </>
      )}

      {sf.box && !owner && <OrderBox shop={store.slug} name={store.name} freeOver={sf.box.freeOver} chat={chatHref} live={!!live} />}
      {!owner && <Link href={chatHref} className="sf-btn sf-sticky-cta"><Ph.ChatsCircle size={18} weight="fill" /> {sf.cta}</Link>}

      {live && !onPrices && (
        <div className="box" style={{ marginTop: 32 }}>
          <CustomerReviews sellerId={live.userId} basePath={base} searchParams={sp} />
        </div>
      )}
      {sf.backdrop?.credit && <p className="sf-backdrop-credit">{sf.backdrop.credit}</p>}
      {live && !owner && (
        <p className="muted" style={{ fontSize: 13, marginTop: 24 }}>
          Store names, logos and business cards are published by the seller. Something wrong or copied from your brand?{" "}
          <Link href={`/report?store=${store.slug}`}>Report this store</Link>
        </p>
      )}
    </div>
  );
}
