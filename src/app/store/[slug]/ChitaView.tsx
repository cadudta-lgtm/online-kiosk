// Página de café e bistrô (tema "chita"): mesa de madeira farta vista de cima, esteira de palha, papel kraft e o cardápio contado pelos estados do Brasil.
import "./brasa.css"; // a comanda da mesa usa a estrutura de lá, com as cores daqui
import "./chita.css";
import Link from "next/link";
import * as Ph from "@phosphor-icons/react/dist/ssr";
import type { House, Storefront } from "@/lib/storefronts";
import { THEME_FONT_URL } from "@/lib/storefronts";
import { framing, productLines } from "@/lib/productLines";
import { externalUrl, formatPrice } from "@/lib/format";
import { CustomerReviews } from "@/components/ReviewList";
import { AddListingCta } from "@/components/AddListingCta";
import { Comanda } from "./Comanda";
import { OpenNow } from "./OpenNow";
import { PricesPage } from "./PricesPage";
import { PartyBox } from "./PartyBox";
import { RegionTable } from "./RegionTable";
import type { Live, ViewAd, ViewStore } from "./StoreView";

type Social = "instagram" | "facebook" | "whatsapp" | "tiktok" | "youtube" | "linkedin";

function Shot({ src, alt = "", eager }: { src: string; alt?: string; eager?: boolean }) {
  const f = framing(src);
  return <img src={f.url} alt={alt} loading={eager ? undefined : "lazy"} style={f.pos ? { objectPosition: f.pos } : undefined} />;
}
/** Foto comum do prato e foto recortada, vista de cima (#hero=1). */
const photo = (ad?: ViewAd) => ad?.images.find((src) => !framing(src).hero);
/** Fotos do destaque: a primeira do prato já aparece no cartão do cardápio, então ele usa as três seguintes, se houver. */
const shotsOf = (ad: ViewAd) => { const all = ad.images.filter((src) => !framing(src).hero); return all.length > 3 ? all.slice(1, 4) : all.slice(0, 1); };
const cutout = (ad?: ViewAd) => ad?.images.map(framing).find((f) => f.hero)?.url;

export function ChitaView({ store, sf, house, ads, item, city, heading, chat, base, sp, live, pricesHref, onPrices, socials }: {
  store: ViewStore; sf: Storefront; house: House; ads: ViewAd[]; item?: ViewAd; city: string | null; heading: string; chat: string; base: string;
  sp: Record<string, string | string[] | undefined>; live?: Live; pricesHref?: string; onPrices?: boolean; socials: readonly (readonly [Social, string])[];
}) {
  const owner = !!live?.owner;
  const home = onPrices ? base || "/" : ""; // na página de preços, o menu volta para a primeira página
  const href = (id: string) => (live ? `/listing/${id}` : `${base}?item=${id}#item`);
  const price = (ad: ViewAd) => (ad.priceCents === 0 ? "Ask" : formatPrice(ad.priceCents));
  const named = (title: string) => ads.find((a) => a.title === title);
  // A loja publicada recebe os anúncios do mais novo para o mais antigo; o cardápio segue a ordem em que o dono os criou.
  const dishes = (live ? [...ads].reverse() : ads).map((ad) => ({ ad, ...productLines(ad.description) }));
  const order = [...Object.keys(house.courseNotes ?? {}), ...dishes.map((d) => d.course ?? "Menu")];
  const courses = [...new Set(order)].map((name) => ({ name, list: dishes.filter((d) => (d.course ?? "Menu") === name) })).filter((c) => c.list.length > 0);
  // Regra do Carlos: nenhum preço na primeira página. Ela mostra os pratos com foto; os sem foto da mesma parte entram numa linha.
  const pictured = courses.filter((c) => c.list.some((d) => photo(d.ad)));
  const slug = (t: string) => `menu-${t.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  const stops = (house.regions ?? []).flatMap((r) => { const ad = named(r.dish), img = cutout(ad); return ad && img ? [{ ...r, img, href: href(ad.id) }] : []; });
  const stars = (house.stars ?? []).flatMap((s) => { const ad = named(s.dish); return ad ? [{ ...s, ad, shots: shotsOf(ad) }] : []; });
  const weekly = house.weekly && named(house.weekly.dish);
  const main = house.places[0];
  const shown = item && productLines(item.description);
  const itemImg = photo(item) ?? cutout(item);

  const intro = (
    <>
      <h1>{heading}</h1>
      <p>{sf.sub}</p>
      <div className="ch-actions">
        <a href="#table" className="ch-btn">{sf.cta}</a>
        <a href="#menu" className="ch-btn-line">See the menu</a>
      </div>
      <OpenNow shifts={house.shifts} place={main.name} pause={house.pause} />
    </>
  );

  return (
    <div className={`store sf sf-theme-chita sf-own${onPrices ? " sf-prices" : ""}`} id="top">
      <link rel="stylesheet" href={THEME_FONT_URL.chita} precedence="default" />
      {owner && (
        <div className="sf-owner">
          <span>This is your store page.</span>
          {live?.verification === "APPROVED" && <Link href="/sell">+ Add a listing</Link>}
          <Link href="/store/settings">Customise page</Link>
          <Link href="/store/studio">Design Studio</Link>
        </div>
      )}
      <header className="ch-nav">
        <Link href={base || "#top"} className="ch-brand">
          {store.logoUrl && <img src={store.logoUrl} alt="" />}
          <b>{store.name}</b>
        </Link>
        <nav aria-label={`${store.name} menu`}>
          <Link href={`${home}#menu`}>Menu</Link>
          {pricesHref && <Link href={pricesHref} aria-current={onPrices ? "page" : undefined}>Prices</Link>}
          {house.party && <Link href={`${home}#party`}>Party box</Link>}
          <a href="#visit">Visit</a>
        </nav>
      </header>

      {onPrices ? (
        <div className="ch-menu ch-prices"><div className="ch-sheet"><PricesPage ads={ads} courses={courses.map((c) => ({ title: c.name, note: house.courseNotes?.[c.name], ads: c.list.map((d) => d.ad) }))} sf={sf} shop={store.slug} price={price} href={href} home={base || "/"} chat={`${home}#table`} /></div></div>
      ) : (
      <>
      {stops.length > 0 ? <RegionTable stops={stops}>{intro}</RegionTable> : <section className="ch-hero plain"><div className="ch-text">{intro}</div></section>}

      {item && shown && (
        <section id="item" className={`ch-item${itemImg ? "" : " plain"}`}>
          {itemImg && <Shot src={itemImg} alt={item.title} eager />}
          <div>
            <h2>{item.title}</h2>
            {shown.say && <em>Say it: {shown.say}</em>}
            <p>{shown.text}</p>
            <b className="ch-price">{price(item)}</b>
            <div className="ch-actions">
              <a href="#table" className="ch-btn">{sf.cta}</a>
              <Link href={`${base}#menu`} className="ch-btn-line">Back to the menu</Link>
            </div>
          </div>
        </section>
      )}

      {stars.map((s) => (
        <section className="ch-star" key={s.dish}>
          {s.shots.length > 0 && (
            <Link href={href(s.ad.id)} className={`ch-star-shots n${s.shots.length}`} aria-label={`${s.name}: see the dish`}>
              {s.shots.map((src) => <Shot key={src} src={src} alt={`${s.name}, served at the table`} />)}
            </Link>
          )}
          <div>
            <h2>{s.name}</h2>
            <em>Say it: {s.say}</em>
            <p>{s.text}</p>
            {s.link && <div className="ch-star-end"><a href={s.link.href} target="_blank" rel="noopener noreferrer"><Ph.Radio size={22} weight="fill" /> {s.link.label}</a></div>}
          </div>
        </section>
      ))}

      <section id="menu" className="ch-menu">
        <div className="ch-sheet">
        <div className="ch-menu-head">
          <h2>The menu</h2>
          <nav aria-label="Parts of the menu">{pictured.map((c) => <a key={c.name} href={`#${slug(c.name)}`}>{c.name}</a>)}</nav>
        </div>
        <div className="ch-courses">
          {pictured.map((c) => {
            const shot = c.list.filter((d) => photo(d.ad)), plain = c.list.filter((d) => !photo(d.ad));
            return (
              <section key={c.name} id={slug(c.name)} className="ch-course">
                <h3>{c.name}</h3>
                {house.courseNotes?.[c.name] && <p className="ch-note">{house.courseNotes[c.name]}</p>}
                {shot.length > 0 && (
                  <ul className={`ch-shots n${Math.min(shot.length, 4)}`}>
                    {shot.map(({ ad, text }) => (
                      <li key={ad.id}><Link href={href(ad.id)}><Shot src={photo(ad)!} /><b>{ad.title}</b><small>{text.split("\n")[0]}</small></Link></li>
                    ))}
                  </ul>
                )}
                {plain.length > 0 && (
                  <p className="ch-also">Also on the menu: {plain.map(({ ad }, i) => <span key={ad.id}>{i > 0 && ", "}<Link href={href(ad.id)}>{ad.title}</Link></span>)}.</p>
                )}
              </section>
            );
          })}
        </div>
        {courses.length === 0 && <p className="ch-note">The menu is on its way.</p>}
        {house.menuNote && <p className="ch-foot">{house.menuNote}</p>}
        {owner && <AddListingCta status={live?.verification} count={ads.length} />}
        </div>
      </section>

      {house.weekly && weekly && (
        <section className="ch-weekly">
          {photo(weekly) && <Shot src={photo(weekly)!} alt={weekly.title} />}
          <div>
            <h2>{house.weekly.title}</h2>
            <p>{house.weekly.text}</p>
            <div className="ch-actions">
              <a href="#table" className="ch-btn" data-book-day={house.weekly.day}>{house.weekly.cta}</a>
            </div>
          </div>
        </section>
      )}

      <div className="ch-table"><Comanda house={house} name={store.name} chat={chat} live={!!live} cta={sf.cta} /></div>

      {house.party && (
        <section id="party" className="ch-party">
          <h2>{house.party.title}</h2>
          <p>{house.party.text}</p>
          <PartyBox house={house} name={store.name} chat={chat} live={!!live} />
          {house.party.more && <a className="ch-more" href={house.party.more.href} target="_blank" rel="noopener noreferrer">{house.party.more.label}</a>}
        </section>
      )}

      {house.story && (
        <section id="about" className="ch-story">
          <Shot src={`${house.story.img}#pos=${(house.story.pos ?? "50% 50%").replace(/%/g, "").replace(" ", ",")}`} />
          <div><h2>{house.story.title}</h2><p>{house.story.text}</p></div>
        </section>
      )}

      </>
      )}

      <section id="visit" className="ch-visit">
        {house.visitImg && <img src={house.visitImg.img} alt={house.visitImg.alt} loading="lazy" />}
        <div className="ch-visit-in">
          <address>
            <h2>Come for lunch</h2>
            <p>{main.address}</p>
            <div className="ch-actions">
              <a href={main.map} target="_blank" rel="noopener noreferrer" className="ch-btn"><Ph.MapPin size={18} weight="fill" /> Directions</a>
              <a href={`tel:${main.tel}`} className="ch-btn-line"><Ph.Phone size={18} weight="fill" /> {main.phone}</a>
            </div>
          </address>
          <div className="ch-hours">
            <OpenNow shifts={house.shifts} place={main.name} pause={house.pause} />
            <dl>{house.hours.map((x) => <div key={x.days}><dt>{x.days}</dt><dd>{x.times}</dd></div>)}</dl>
            {main.note && <p>{main.note}</p>}
          </div>
        </div>
        <div id="contact" className="ch-links">
          {live && <Link href={chat}><Ph.ChatsCircle size={20} weight="fill" /> Chat on Kiosk</Link>}
          {socials.filter(([k]) => store[k]).map(([k, label]) => <a key={k} href={externalUrl(store[k])!} target="_blank" rel="noopener noreferrer">{label}</a>)}
          {store.website && <a href={externalUrl(store.website)!} target="_blank" rel="noopener noreferrer">Official website</a>}
          {house.links?.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a>)}
          {live && <Link href={`${base}/card`}>Business card</Link>}
          {city && <span>{city}</span>}
        </div>
      </section>

      {live && <div className="box" id="reviews"><CustomerReviews sellerId={live.userId} basePath={base} searchParams={sp} /></div>}
      {live && !owner && (
        <p className="ch-report">
          Store names, logos and business cards are published by the seller. Something wrong or copied from your brand?{" "}
          <Link href={`/report?store=${store.slug}`}>Report this store</Link>
        </p>
      )}
    </div>
  );
}
