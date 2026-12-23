import Link from "next/link";
import type { Icon as PhIcon } from "@phosphor-icons/react";
import * as Ph from "@phosphor-icons/react/dist/ssr";
import type { Storefront } from "@/lib/storefronts";
import { discount, framing, productLines } from "@/lib/productLines";
import { formatPrice } from "@/lib/format";
import { FramedPhoto } from "@/components/FramedPhoto";
import { RowArrows } from "./RowArrows";
import type { ViewAd } from "./StoreView";

// Seções do tipo "cosmetics" (tema glow): beleza e cosméticos, com as modelos das campanhas em destaque.
// Regra das fotos: com 2 ou mais, a primeira é a de quem usa o produto e a última é a embalagem.

type Icon = (name: string) => PhIcon;
type Href = (x: string) => string;

export function Photo({ src, alt = "", lazy = true, square }: { src: string; alt?: string; lazy?: boolean; square?: boolean }) {
  const f = framing(src);
  const style: React.CSSProperties = f.crop
    ? { transform: `scale(${100 / f.crop.w})`, transformOrigin: `${(f.crop.x / (100 - f.crop.w)) * 100}% ${(f.crop.y / (100 - f.crop.w)) * 100}%` }
    : { objectPosition: f.pos };
  if (square && f.fit) return <span className="gl-photo"><FramedPhoto src={src} alt={alt} lazy={lazy} /></span>;
  return <span className="gl-photo"><img src={f.url} alt={alt} loading={lazy ? "lazy" : undefined} style={style} /></span>;
}

const pack = (ad: ViewAd) => ad.images[ad.images.length - 1];
const worn = (ad: ViewAd) => ad.images.length > 1;

function Price({ ad, was, badge }: { ad: ViewAd; was?: number; badge?: boolean }) {
  const off = discount(ad.priceCents, was);
  return (
    <span className="gl-price">
      <b>{ad.priceCents > 0 ? formatPrice(ad.priceCents) : "Ask for the price"}</b>
      {off > 0 && <s><span className="sr-only">Was </span>{formatPrice(was!)}</s>}
      {off > 0 && badge && <em>{off}% off</em>}
    </span>
  );
}

function Card({ ad, href }: { ad: ViewAd; href: string }) {
  const l = productLines(ad.description);
  const off = discount(ad.priceCents, l.wasCents);
  return (
    <Link href={href} className="gl-card">
      <span className={`gl-pic${worn(ad) ? " worn" : ""}`}>
        {ad.images[0] ? <Photo src={ad.images[0]} square /> : <span className="gl-nophoto">No photo</span>}
        {worn(ad) && <span className="gl-pack"><Photo src={pack(ad)} /></span>}
        {off > 0 && <em className="gl-off">{off}% off</em>}
      </span>
      {l.brand && <small>{l.brand}</small>}
      <span className="gl-title">{ad.title}</span>
      <Price ad={ad} was={l.wasCents} />
      <span className="gl-go">View product</span>
    </Link>
  );
}

/** Busca guiada: o que o cabelo ou a pele precisa. */
export function Finder({ f, icon, href, has }: { f: NonNullable<Storefront["finder"]>; icon: Icon; href: Href; has: (q: string) => boolean }) {
  const items = f.items.filter((it) => has(it.q));
  if (items.length < 2) return null;
  return (
    <section className="gl-finder" aria-labelledby="gl-finder">
      <h2 id="gl-finder">{f.title}</h2>
      <ul>
        {items.map((it) => {
          const I = icon(it.icon);
          return <li key={it.q}><Link href={href(it.q)}><span><I size={24} /></span>{it.label}</Link></li>;
        })}
      </ul>
    </section>
  );
}

/** As modelos das campanhas, cada uma com o produto que ela divulga. */
export function Lookbook({ ads, href, title, text }: { ads: ViewAd[]; href: Href; title: string; text: string }) {
  const list = ads.filter(worn);
  if (list.length < 3) return null;
  return (
    <section className="gl-look" aria-labelledby="gl-look">
      <div className="gl-head"><h2 id="gl-look">{title}</h2><p>{text}</p><RowArrows target="gl-look-row" /></div>
      <ul id="gl-look-row" tabIndex={0} aria-label={title}>
        {list.map((ad) => (
          <li key={ad.id}>
            <Link href={href(ad.id)}>
              <span className="gl-look-pic"><Photo src={ad.images[0]} square /></span>
              <span className="gl-tag">
                <span className="gl-pack"><Photo src={pack(ad)} /></span>
                <span><b>{ad.title}</b><small>{ad.priceCents > 0 ? formatPrice(ad.priceCents) : "Ask for the price"}</small></span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Ofertas: só aparece quando há preço antigo de verdade (linha "Was:"). */
export function Offers({ ads, href, all }: { ads: ViewAd[]; href: Href; all: string }) {
  const list = ads.map((ad) => ({ ad, off: discount(ad.priceCents, productLines(ad.description).wasCents) })).filter((x) => x.off > 0);
  if (list.length < 2) return null;
  return (
    <section className="gl-offers" aria-label="Offers">
      <Link href={all} className="gl-promo">
        <span>On offer now</span>
        <b>Up to {Math.max(...list.map((x) => x.off))}%&nbsp;off</b>
        <span className="gl-pill">See the offers</span>
      </Link>
      <div className="gl-row" tabIndex={0} role="group" aria-label="Products on offer">
        {list.slice(0, 8).map(({ ad }) => <Card key={ad.id} ad={ad} href={href(ad.id)} />)}
      </div>
    </section>
  );
}

/** As marcas saem das linhas "Brand:" dos produtos; o texto de cada uma é opcional. */
export function Brands({ ads, href, notes }: { ads: ViewAd[]; href: Href; notes?: Record<string, string> }) {
  const by = new Map<string, ViewAd[]>();
  for (const ad of ads) {
    const b = productLines(ad.description).brand;
    if (b) by.set(b, [...(by.get(b) ?? []), ad]);
  }
  if (by.size < 2) return null;
  return (
    <section className="gl-brands" aria-labelledby="gl-brands">
      <h2 id="gl-brands">Our brands</h2>
      <ul>
        {[...by].map(([name, list]) => (
          <li key={name}>
            <Link href={href(name.toLowerCase())}>
              <span className="gl-brand-pics">{list.filter((a) => a.images[0]).slice(-2).map((a) => <Photo key={a.id} src={pack(a)} />)}</span>
              <b>{name}</b>
              {notes?.[name] && <p>{notes[name]}</p>}
              <span className="gl-pill">Shop {name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function GlowItem({ ad, chat, cta, back }: { ad: ViewAd; chat: string; cta: string; back: string }) {
  const l = productLines(ad.description);
  return (
    <section id="item" className="gl-item">
      <div className={`gl-gallery n${Math.min(ad.images.length, 3)}`}>{ad.images.slice(0, 5).map((src) => <Photo key={src} src={src} lazy={false} square />)}</div>
      <div>
        {l.brand && <small>{l.brand}</small>}
        <h2>{ad.title}</h2>
        <Price ad={ad} was={l.wasCents} badge />
        <p>{l.text}</p>
        <div className="sf-hero-btns">
          <Link href={chat} className="sf-btn"><Ph.ChatsCircle size={18} weight="fill" /> {cta}</Link>
          <Link href={back} className="sf-btn-line">Back to all products</Link>
        </div>
        {l.credit && <small className="gl-credit">Photo: {l.credit}</small>}
      </div>
    </section>
  );
}

export function GlowCatalogue({ list, title, q, base, chips, href, empty, children }: {
  list: ViewAd[]; title: string; q: string; base: string; chips: { label: string; q: string }[]; href: { ad: Href; q: Href }; empty: string; children?: React.ReactNode;
}) {
  return (
    <section id="catalogue" className="sf-catalogue">
      <div className="sf-cat-head">
        <h2>{title}</h2>
        <form className="sf-search" action={`${base}#catalogue`}>
          <Ph.MagnifyingGlass size={18} />
          <input name="q" defaultValue={q} placeholder="Search products" aria-label="Search products" />
          <button type="submit" className="sf-btn">Search</button>
        </form>
        <div className="sf-chips">
          <Link href={`${base}#catalogue`} className={!q ? "on" : ""}>All</Link>
          {chips.map((c) => <Link key={c.q} href={href.q(c.q)} className={q === c.q ? "on" : ""}>{c.label}</Link>)}
        </div>
        <p className="gl-count">{list.length} {list.length === 1 ? "product" : "products"}</p>
      </div>
      <div className="gl-grid">{list.map((ad) => <Card key={ad.id} ad={ad} href={href.ad(ad.id)} />)}</div>
      {list.length === 0 && <p className="muted">{empty}</p>}
      {children}
    </section>
  );
}

/** Faixa larga com foto de campanha e um só convite: pedir uma sugestão no chat. */
export function GlowBand({ band, src, href }: { band: Storefront["band"]; src?: string; href: string }) {
  return (
    <section className={`gl-band${src ? "" : " plain"}`}>
      {src && <Photo src={src} />}
      <div>
        <span className="sf-kicker">{band.kicker}</span>
        <h2>{band.title.replace("\n", " ")}</h2>
        <Link href={href} className="gl-pill">{band.button}</Link>
      </div>
    </section>
  );
}

export function Faq({ items }: { items: NonNullable<Storefront["faq"]> }) {
  return (
    <section className="gl-faq" aria-labelledby="gl-faq">
      <h2 id="gl-faq">Good to know</h2>
      <div>{items.map((f) => <details key={f.q}><summary>{f.q}<Ph.Plus size={18} /></summary><p>{f.a}</p></details>)}</div>
    </section>
  );
}

export function Visit({ v }: { v: NonNullable<Storefront["visit"]> }) {
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v.address)}`;
  return (
    <div className="gl-visit">
      <p><Ph.MapPin size={20} /><span><b>{v.address}</b><a href={map} target="_blank" rel="noopener noreferrer">Open in Google Maps</a></span></p>
      <p><Ph.Clock size={20} /><span>{v.hours}</span></p>
      {v.phone && <p><Ph.Phone size={20} /><a href={`tel:${v.phone.replace(/\s/g, "")}`}>{v.phone}</a></p>}
    </div>
  );
}
