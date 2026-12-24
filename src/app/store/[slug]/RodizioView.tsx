// Página de rodízio (tema "rodizio"). O fio da página é a ficha verde e vermelha da mesa: verde, os espetos continuam vindo.
// Usa a mesma ficha de casa (House) da churrascaria "brasa", com os dados próprios em house.rodizio, house.mixer e house.groups.
import "./rodizio.css";
import Link from "next/link";
import * as Ph from "@phosphor-icons/react/dist/ssr";
import type { House, Rodizio, Storefront } from "@/lib/storefronts";
import { THEME_FONT_URL } from "@/lib/storefronts";
import { framing, productLines } from "@/lib/productLines";
import { externalUrl, formatPrice } from "@/lib/format";
import { CustomerReviews } from "@/components/ReviewList";
import { AddListingCta } from "@/components/AddListingCta";
import { CaipirinhaMixer, Evening, Sparks, TableRequest, Token } from "./Evening";
import { NavMenu } from "./NavMenu";
import { OpenNow } from "./OpenNow";
import { PricesPage } from "./PricesPage";
import type { Live, ViewAd, ViewStore } from "./StoreView";

type Social = "instagram" | "facebook" | "whatsapp" | "tiktok" | "youtube" | "linkedin";

function Shot({ src, alt = "", eager }: { src: string; alt?: string; eager?: boolean }) {
  const f = framing(src);
  return <img src={f.url} alt={alt} loading={eager ? undefined : "lazy"} style={f.pos ? { objectPosition: f.pos } : undefined} />;
}

export function RodizioView({ store, sf, house, r, ads, item, city, heading, chat, base, sp, live, socials, prices, onPrices }: {
  store: ViewStore; sf: Storefront; house: House; r: Rodizio; ads: ViewAd[]; item?: ViewAd; city: string | null; heading: string; chat: string; base: string;
  sp: Record<string, string | string[] | undefined>; live?: Live; socials: readonly (readonly [Social, string])[]; prices?: string; onPrices: boolean;
}) {
  const owner = !!live?.owner;
  const href = (id: string) => (live ? `/listing/${id}` : `${base}?item=${id}#item`);
  const price = (ad: ViewAd) => (ad.priceCents === 0 ? "Ask" : formatPrice(ad.priceCents));
  // A loja publicada recebe os anúncios do mais novo para o mais antigo; o cardápio segue a ordem em que o dono os criou.
  const dishes = (live ? [...ads].reverse() : ads).map((ad) => ({ ad, ...productLines(ad.description) }));
  const order = [...Object.keys(house.courseNotes ?? {}), ...dishes.map((d) => d.course ?? "Menu")];
  const courses = [...new Set(order)].map((name) => ({ name, list: dishes.filter((d) => (d.course ?? "Menu") === name) })).filter((c) => c.list.length > 0);
  const plates = dishes.filter((d) => d.ad.images.length > 0 && d.course !== r.course).slice(0, 8);
  const place = house.places[0];
  const shown = item && productLines(item.description);
  const home = onPrices ? base : "";
  const links: [string, string][] = [[`${home}#rodizio`, "The BBQ"], [`${home}#menu`, "Menu"], ...(house.mixer ? [[`${home}#bar`, "Bar"] as [string, string]] : []), ...(house.groups ? [[`${home}#groups`, "Groups"] as [string, string]] : []), ...(prices ? [[prices, "Prices"] as [string, string]] : []), [`${home}#visit`, "Visit"]];

  return (
    <div className={`store sf sf-theme-rodizio sf-own${onPrices ? " sf-prices" : ""}`} id="top">
      <link rel="stylesheet" href={THEME_FONT_URL.rodizio} precedence="default" />
      {sf.backdrop && (
        <div className="rz-bg" aria-hidden="true">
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

      <header className="rz-nav">
        <Link href={base || "#top"} className="rz-brand" aria-label={store.name}>{store.logoUrl ? <img src={store.logoUrl} alt={`${store.name} logo`} /> : <b>{store.name}</b>}</Link>
        <nav aria-label={`${store.name} menu`}>{links.map(([to, label]) => <Link key={to} href={to} aria-current={onPrices && to === prices ? "page" : undefined}>{label}</Link>)}</nav>
        <Link href={`${home}#table`} className="rz-btn">{sf.cta}</Link>
        <NavMenu label={`${store.name} menu`} links={links} current={onPrices ? prices : undefined} />
      </header>

      {onPrices ? (
        <PricesPage ads={ads} sf={sf} shop={store.slug} price={price} href={href} home={base} chat={`${base}#table`}
          courses={courses.map((c) => ({ title: c.name, note: house.courseNotes?.[c.name], ads: c.list.map((d) => d.ad) }))} />
      ) : (
        <Evening>
          <section className="rz-hero">
            <img className="rz-hero-photo" src={house.hero.img} alt="" fetchPriority="high" style={{ "--pos": house.hero.pos, "--mpos": house.hero.mpos ?? house.hero.pos } as React.CSSProperties} />
            <Sparks />
            <div className="rz-hero-text">
              <h1>{heading}</h1>
              <p>{sf.sub}</p>
              <div className="rz-actions">
                <a href="#table" className="rz-btn">{sf.cta}</a>
                <a href="#rodizio" className="rz-btn-line">See what&rsquo;s on the skewers</a>
              </div>
              <OpenNow shifts={house.shifts} place={place.name} />
            </div>
          </section>
          <div className="rz-wave" aria-hidden="true" />

          {item && shown && (
            <section id="item" className={`rz-item${item.images[0] ? "" : " plain"}`}>
              {item.images[0] && <Shot src={item.images[0]} alt={item.title} eager />}
              <div>
                <h2>{item.title}</h2>
                <p>{shown.text}</p>
                <b className="rz-price">{price(item)}</b>
                <div className="rz-actions">
                  <a href="#table" className="rz-btn">{sf.cta}</a>
                  <Link href={`${base}#menu`} className="rz-btn-line">Back to the menu</Link>
                </div>
              </div>
            </section>
          )}

          <section id="rodizio" className="rz-rodizio">
            <div className="rz-head"><h2>{r.title}</h2><p>{r.text}</p></div>
            <Token r={r} />
          </section>

          <section id="menu" className="rz-menu">
            <div className="rz-head"><h2>Or order from the grill</h2>{house.menuNote && <p>{house.menuNote}</p>}</div>
            {plates.length > 0 && (
              <ul className="rz-plates">
                {plates.map(({ ad, course }) => <li key={ad.id}><Link href={href(ad.id)}><Shot src={ad.images[0]} /><span><b>{ad.title.replace(/ \([^)]*\)$/, "")}</b>{course && <small>{course}</small>}</span></Link></li>)}
              </ul>
            )}
            {courses.length === 0 && <p>The menu is on its way.</p>}
            {prices && <Link href={prices} className="rz-btn-line">Full menu and prices <Ph.ArrowRight size={18} weight="bold" /></Link>}
            {owner && <AddListingCta status={live?.verification} count={ads.length} />}
          </section>

          {house.mixer && <section id="bar"><CaipirinhaMixer m={house.mixer} /></section>}

          <TableRequest house={house} r={r} name={store.name} chat={chat} live={!!live} cta={sf.cta} />

          {house.groups && (
            <section id="groups" className="rz-groups">
              <Shot src={house.groups.img} />
              <div>
                <h2>{house.groups.title}</h2>
                <p>{house.groups.text}</p>
                <dl>{house.groups.rooms.map((x) => <div key={x.label}><dt>{x.label}</dt><dd>{x.people}</dd></div>)}</dl>
                <div className="rz-actions">
                  <a href={`tel:${place.tel}`} className="rz-btn"><Ph.Phone size={18} weight="fill" /> Call the team</a>
                  <a href={house.groups.url} target="_blank" rel="noopener noreferrer" className="rz-btn-line">Functions at {store.name}</a>
                </div>
              </div>
            </section>
          )}

          {house.story && (
            <section id="about" className="rz-story">
              <div>
                <h2>{house.story.title}</h2>
                <p>{house.story.text}</p>
                {house.awards && <ul>{house.awards.map((a) => <li key={a.name}><b>{a.name}</b><span>{a.years}</span></li>)}</ul>}
              </div>
              <div className="rz-wall">{r.wall.map((src) => <Shot key={src} src={src} />)}</div>
            </section>
          )}

          <section id="visit" className="rz-visit">
            <div>
              <h2>{house.visitTitle ?? "Come and eat"}</h2>
              <address>{place.address}</address>
              <div className="rz-actions">
                <a href={place.map} target="_blank" rel="noopener noreferrer" className="rz-btn"><Ph.MapPin size={18} weight="fill" /> Directions</a>
                <a href={`tel:${place.tel}`} className="rz-btn-line"><Ph.Phone size={18} weight="fill" /> {place.phone}</a>
              </div>
            </div>
            <div className="rz-hours">
              <dl>{house.hours.map((x) => <div key={x.days}><dt>{x.days}</dt><dd>{x.times.split(", ").map((t) => <span key={t}>{t}</span>)}</dd></div>)}</dl>
              {place.note && <p>{place.note}</p>}
            </div>
            <div id="contact" className="rz-links">
              {live && <Link href={chat}><Ph.ChatsCircle size={20} weight="fill" /> Chat on Kiosk</Link>}
              {socials.filter(([k]) => store[k]).map(([k, label]) => <a key={k} href={externalUrl(store[k])!} target="_blank" rel="noopener noreferrer">{label}</a>)}
              {store.website && <a href={externalUrl(store.website)!} target="_blank" rel="noopener noreferrer">Official website</a>}
              {house.giftUrl && <a href={house.giftUrl} target="_blank" rel="noopener noreferrer"><Ph.Gift size={20} weight="fill" /> Gift vouchers</a>}
              {live && <Link href={`${base}/card`}>Business card</Link>}
              {city && <span>{city}</span>}
            </div>
          </section>

          {live && <div className="box" id="reviews"><CustomerReviews sellerId={live.userId} basePath={base} searchParams={sp} /></div>}
          {live && !owner && (
            <p className="rz-report">
              Store names, logos and business cards are published by the seller. Something wrong or copied from your brand?{" "}
              <Link href={`/report?store=${store.slug}`}>Report this store</Link>
            </p>
          )}
        </Evening>
      )}
    </div>
  );
}
