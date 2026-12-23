// Página de restaurante (tema "brasa"). O fio da página é a comanda: a mesa e a tábua que o cliente escolhe viram um pedido para o chat.
import "./brasa.css";
import Link from "next/link";
import * as Ph from "@phosphor-icons/react/dist/ssr";
import type { House, Storefront } from "@/lib/storefronts";
import { THEME_FONT_URL } from "@/lib/storefronts";
import { framing, productLines } from "@/lib/productLines";
import { externalUrl, formatPrice } from "@/lib/format";
import { CustomerReviews } from "@/components/ReviewList";
import { AddListingCta } from "@/components/AddListingCta";
import { Comanda } from "./Comanda";
import { HeroSlides } from "./HeroSlides";
import { OpenNow } from "./OpenNow";
import { NavMenu } from "./NavMenu";
import { PricesPage } from "./PricesPage";
import type { Live, ViewAd, ViewStore } from "./StoreView";

type Social = "instagram" | "facebook" | "whatsapp" | "tiktok" | "youtube" | "linkedin";

/** Foto com o ponto de foco escrito no endereço (#pos=50,60). */
function Shot({ src, alt = "", eager }: { src: string; alt?: string; eager?: boolean }) {
  const f = framing(src);
  return <img src={f.url} alt={alt} loading={eager ? undefined : "lazy"} style={f.pos ? { objectPosition: f.pos } : undefined} />;
}

/** Mosaico sem buracos em 2 ou 4 colunas: a primeira foto e a do prato da capa ficam grandes; algumas ficam largas até fechar a última fileira. */
function tile<T extends { star: boolean }>(list: T[]): (T & { size: "" | "big" | "wide" })[] {
  const star = list.findIndex((x, i) => i > 0 && x.star);
  const big = list.length < 5 ? [] : list.length < 8 ? [0] : [0, star > 0 ? star : Math.floor(list.length / 2)];
  let wide = (4 - ((list.length + big.length * 3) % 4)) % 4;
  return list.map((x, i) => ({ ...x, size: big.includes(i) ? "big" : i > 1 - Number(list.length < 5) && wide > 0 && wide-- ? "wide" : "" }));
}

export function BrasaView({ store, sf, house, ads, item, city, heading, chat, base, sp, live, socials, prices, onPrices }: {
  store: ViewStore; sf: Storefront; house: House; ads: ViewAd[]; item?: ViewAd; city: string | null; heading: string; chat: string; base: string;
  sp: Record<string, string | string[] | undefined>; live?: Live; socials: readonly (readonly [Social, string])[]; prices?: string; onPrices: boolean;
}) {
  const owner = !!live?.owner;
  const href = (id: string) => (live ? `/listing/${id}` : `${base}?item=${id}#item`);
  const price = (ad: ViewAd) => (ad.priceCents === 0 ? "Ask" : formatPrice(ad.priceCents));
  // A loja publicada recebe os anúncios do mais novo para o mais antigo; o cardápio segue a ordem em que o dono os criou.
  // As partes aparecem na ordem dos pratos; sem a linha "Course:", tudo fica em "Menu".
  const dishes = (live ? [...ads].reverse() : ads).map((ad) => ({ ad, ...productLines(ad.description) }));
  const order = [...Object.keys(house.courseNotes ?? {}), ...dishes.map((d) => d.course ?? "Menu")];
  const courses = [...new Set(order)].map((name) => ({ name, list: dishes.filter((d) => (d.course ?? "Menu") === name) })).filter((c) => c.list.length > 0);
  // Capa em movimento: as fotos dos pratos marcadas com #hero=1; sem nenhuma, a foto do tema.
  const own = ads.flatMap((a) => a.images).map(framing).filter((f) => f.hero).map((f) => ({ img: f.url, pos: f.pos, mpos: f.mpos }));
  const slides = own.length ? own : [house.hero];
  const photos = (ad: ViewAd) => ad.images.filter((src) => !framing(src).hero);
  const plates = tile(dishes.filter((d) => photos(d.ad).length > 0).slice(0, 16).map(({ ad }) => ({ ad, star: ad.images.some((src) => framing(src).hero) })));
  const main = house.places[0];
  const shown = item && productLines(item.description);
  const home = onPrices ? base : ""; // na página de preços, as âncoras voltam para a primeira página
  const links: [string, string][] = [[`${home}#menu`, "Dishes"], ...(prices ? [[prices, "Prices"] as [string, string]] : []), ...(house.board ? [[`${home}#board`, "Sharing board"] as [string, string]] : []), [`${home}#visit`, "Visit"]];

  return (
    <div className={`store sf sf-theme-brasa sf-own${onPrices ? " sf-prices" : ""}`} id="top">
      <link rel="stylesheet" href={THEME_FONT_URL.brasa} precedence="default" />
      {sf.backdrop && (
        <div className="br-bg" aria-hidden="true">
          <picture><source media="(max-width: 640px), (orientation: portrait)" srcSet={sf.backdrop.sm} /><img src={sf.backdrop.img} alt="" /></picture>
        </div>
      )}
      {owner && (
        <div className="sf-owner">
          <span>This is your store page.</span>
          {live?.verification === "APPROVED" && <Link href="/sell">+ Add a listing</Link>}
          <Link href="/store/settings">Customise page</Link>
          <Link href="/store/studio">Design Studio</Link>
        </div>
      )}

      <header className="br-nav">
        <NavMenu label={`${store.name} menu`} links={links} current={onPrices ? prices : undefined} />
        <nav aria-label={`${store.name} menu`}>{links.map(([to, label]) => <Link key={to} href={to} aria-current={onPrices && to === prices ? "page" : undefined}>{label}</Link>)}</nav>
        <Link href={base || "#top"} className="br-brand"><b>{store.name}</b></Link>
        <Link href={`${home}#table`} className="br-btn-line">{sf.cta}</Link>
      </header>
      {onPrices ? (
        <PricesPage ads={ads} sf={sf} shop={store.slug} price={price} href={href} home={base} chat={`${base}#table`}
          courses={courses.map((c) => ({ title: c.name, note: house.courseNotes?.[c.name], ads: c.list.map((d) => d.ad) }))} />
      ) : (
      <>
      <section className="br-hero">
        <HeroSlides slides={slides} />
        <div className="br-hero-text">
          {store.logoUrl && <img src={store.logoUrl} alt={`${store.name} logo`} />}
          <h1>{heading}</h1>
          <p>{sf.sub}</p>
          <div className="br-actions">
            <a href="#table" className="br-btn">{sf.cta}</a>
            <a href="#menu" className="br-btn-line">See the dishes</a>
          </div>
          <OpenNow shifts={house.shifts} place={main.name} />
        </div>
      </section>

      {item && shown && (
        <section id="item" className={`br-item${photos(item)[0] ? "" : " plain"}`}>
          {photos(item)[0] && <div className="br-item-photos">{photos(item).map((src, i) => <Shot key={src} src={src} alt={i ? "" : item.title} eager />)}</div>}
          <div className="br-item-text">
            <h2>{item.title}</h2>
            {shown.say && <em>Say it: {shown.say}</em>}
            <p>{shown.text}</p>
            <b className="br-price">{price(item)}</b>
            <div className="br-actions">
              <a href="#table" className="br-btn">{sf.cta}</a>
              <Link href={`${base}#menu`} className="br-btn-line">Back to the menu</Link>
            </div>
          </div>
        </section>
      )}

      <section id="menu" className="br-menu">
        <div className="br-menu-head">
          <h2>The menu</h2>
          {prices && <Link href={prices} className="br-btn-line">All dishes and prices <Ph.ArrowRight size={18} weight="bold" /></Link>}
        </div>
        {plates.length > 0 && (
          <ul className="br-plates">
            {/* A quantidade ("250 g") fica na página de preços e no prato aberto. */}
            {plates.map(({ ad, size }) => <li key={ad.id} className={size || undefined}><Link href={href(ad.id)}><Shot src={photos(ad)[0]} /><b>{ad.title.replace(/, \d[^,]*$/, "")}</b></Link></li>)}
          </ul>
        )}
        {courses.length === 0 && <p className="br-note">The menu is on its way.</p>}
        {house.menuNote && <p className="br-foot">{house.menuNote}</p>}
        {owner && <AddListingCta status={live?.verification} count={ads.length} />}
      </section>

      <Comanda house={house} name={store.name} chat={chat} live={!!live} cta={sf.cta} />

      {house.cut && (
        <section className="br-cut">
          <img src={house.cut.img} alt="" loading="lazy" style={{ objectPosition: house.cut.pos }} />
          <div>
            <h2>{house.cut.title}</h2>
            <em>Say it: {house.cut.say}</em>
            <p>{house.cut.text}</p>
          </div>
        </section>
      )}

      {house.story && (
        <section id="about" className="br-story">
          <img src={house.story.img} alt="" loading="lazy" style={{ objectPosition: house.story.pos }} />
          <div><h2>{house.story.title}</h2><p>{house.story.text}</p></div>
        </section>
      )}

      <section id="visit" className="br-visit">
        <h2>Come and eat</h2>
        <div className="br-places">
          {house.places.map((p) => (
            <address key={p.name}>
              <h3>{p.name}</h3>
              <p>{p.address}</p>
              {p.note && <p>{p.note}</p>}
              <div className="br-actions">
                <a href={`tel:${p.tel}`} className="br-btn-line"><Ph.Phone size={18} weight="fill" /> {p.phone}</a>
                <a href={p.map} target="_blank" rel="noopener noreferrer" className="br-btn-line"><Ph.MapPin size={18} weight="fill" /> Directions</a>
              </div>
            </address>
          ))}
          <div className="br-hours">
            <h3>{main.name} hours</h3>
            <dl>{house.hours.map((x) => <div key={x.days}><dt>{x.days}</dt><dd>{x.times.split(", ").map((t) => <span key={t}>{t}</span>)}</dd></div>)}</dl>
            <p>Hours can change on public holidays.</p>
          </div>
        </div>
        <div id="contact" className="br-links">
          {live && <Link href={chat}><Ph.ChatsCircle size={20} weight="fill" /> Chat on Kiosk</Link>}
          {socials.filter(([k]) => store[k]).map(([k, label]) => <a key={k} href={externalUrl(store[k])!} target="_blank" rel="noopener noreferrer">{label}</a>)}
          {store.website && <a href={externalUrl(store.website)!} target="_blank" rel="noopener noreferrer">Official website</a>}
          {live && <Link href={`${base}/card`}>Business card</Link>}
          {city && <span>{city}</span>}
        </div>
      </section>

      {live && <div className="box" id="reviews"><CustomerReviews sellerId={live.userId} basePath={base} searchParams={sp} /></div>}
      {live && !owner && (
        <p className="br-report">
          Store names, logos and business cards are published by the seller. Something wrong or copied from your brand?{" "}
          <Link href={`/report?store=${store.slug}`}>Report this store</Link>
        </p>
      )}
      </>
      )}
    </div>
  );
}
