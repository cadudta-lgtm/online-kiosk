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
import { OpenNow } from "./OpenNow";
import type { Live, ViewAd, ViewStore } from "./StoreView";

type Social = "instagram" | "facebook" | "whatsapp" | "tiktok" | "youtube" | "linkedin";

/** Foto com o ponto de foco escrito no endereço (#pos=50,60). */
function Shot({ src, alt = "", eager }: { src: string; alt?: string; eager?: boolean }) {
  const f = framing(src);
  return <img src={f.url} alt={alt} loading={eager ? undefined : "lazy"} style={f.pos ? { objectPosition: f.pos } : undefined} />;
}

export function BrasaView({ store, sf, house, ads, item, city, heading, chat, base, sp, live, socials }: {
  store: ViewStore; sf: Storefront; house: House; ads: ViewAd[]; item?: ViewAd; city: string | null; heading: string; chat: string; base: string;
  sp: Record<string, string | string[] | undefined>; live?: Live; socials: readonly (readonly [Social, string])[];
}) {
  const owner = !!live?.owner;
  const href = (id: string) => (live ? `/listing/${id}` : `${base}?item=${id}#item`);
  const price = (ad: ViewAd) => (ad.priceCents === 0 ? "Ask" : formatPrice(ad.priceCents));
  // A loja publicada recebe os anúncios do mais novo para o mais antigo; o cardápio segue a ordem em que o dono os criou.
  // As partes aparecem na ordem dos pratos; sem a linha "Course:", tudo fica em "Menu".
  const dishes = (live ? [...ads].reverse() : ads).map((ad) => ({ ad, ...productLines(ad.description) }));
  const order = [...Object.keys(house.courseNotes ?? {}), ...dishes.map((d) => d.course ?? "Menu")];
  const courses = [...new Set(order)].map((name) => ({ name, list: dishes.filter((d) => (d.course ?? "Menu") === name) })).filter((c) => c.list.length > 0);
  const slug = (t: string) => `menu-${t.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  // Capa: a foto recortada que o dono marcou com #hero=1; sem ela, a foto de ponta a ponta do tema.
  const cutout = ads.flatMap((a) => a.images).map(framing).find((f) => f.hero)?.url;
  const photos = (ad: ViewAd) => ad.images.filter((src) => !framing(src).hero);
  const plates = dishes.filter((d) => photos(d.ad).length > 0).slice(0, 6);
  const main = house.places[0];
  const shown = item && productLines(item.description);

  return (
    <div className="store sf sf-theme-brasa sf-own" id="top">
      <link rel="stylesheet" href={THEME_FONT_URL.brasa} precedence="default" />
      {owner && (
        <div className="sf-owner">
          <span>This is your store page.</span>
          {live?.verification === "APPROVED" && <Link href="/sell">+ Add a listing</Link>}
          <Link href="/store/settings">Customise page</Link>
          <Link href="/store/studio">Design Studio</Link>
        </div>
      )}

      <section className={`br-hero${cutout ? " cut" : ""}`}>
        {cutout ? <img className="br-hero-cut" src={cutout} alt={house.board ? "Sharing board with grilled meats, cassava and fries" : ""} fetchPriority="high" /> : (
          <>
            <img className="br-hero-img" src={house.hero.img} alt="" fetchPriority="high" style={{ "--pos": house.hero.pos, "--mpos": house.hero.mpos ?? house.hero.pos } as React.CSSProperties} />
            <span className="br-embers" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</span>
          </>
        )}
        <header className="br-nav">
          <Link href={base || "#top"} className="br-brand">
            {store.logoUrl && <img src={store.logoUrl} alt="" />}
            <b>{store.name}</b>
          </Link>
          <nav aria-label={`${store.name} menu`}>
            <a href="#menu">Menu</a>
            {house.board && <a href="#board">Sharing board</a>}
            <a href="#visit">Visit</a>
          </nav>
        </header>
        <div className="br-hero-text">
          <h1>{heading}</h1>
          <p>{sf.sub}</p>
          <div className="br-actions">
            <a href="#table" className="br-btn">{sf.cta}</a>
            <a href="#menu" className="br-btn-line">See the menu</a>
          </div>
          <OpenNow shifts={house.shifts} place={main.name} />
        </div>
      </section>

      {item && shown && (
        <section id="item" className={`br-item${photos(item)[0] ? "" : " plain"}`}>
          {photos(item)[0] && <Shot src={photos(item)[0]} alt={item.title} eager />}
          <div>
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

      <section id="menu" className="br-menu">
        <div className="br-menu-head">
          <h2>The menu</h2>
          <nav aria-label="Parts of the menu">{courses.map((c) => <a key={c.name} href={`#${slug(c.name)}`}>{c.name}</a>)}</nav>
        </div>
        {plates.length > 2 && (
          <ul className="br-plates">
            {plates.map(({ ad }) => <li key={ad.id}><Link href={href(ad.id)}><Shot src={photos(ad)[0]} /><b>{ad.title}</b></Link></li>)}
          </ul>
        )}
        <div className="br-courses">
          {courses.map((c) => (
            <section key={c.name} id={slug(c.name)} className="br-course">
              <h3>{c.name}</h3>
              {house.courseNotes?.[c.name] && <p className="br-note">{house.courseNotes[c.name]}</p>}
              <ul>
                {c.list.map(({ ad, text }) => (
                  <li key={ad.id}>
                    <Link href={href(ad.id)}>
                      <span><b>{ad.title}</b><small>{text.split("\n")[0]}</small></span>
                      <strong>{price(ad)}</strong>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        {courses.length === 0 && <p className="br-note">The menu is on its way.</p>}
        {house.menuNote && <p className="br-foot">{house.menuNote}</p>}
        {owner && <AddListingCta status={live?.verification} count={ads.length} />}
      </section>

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
    </div>
  );
}
