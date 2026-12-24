import Link from "next/link";
import * as Ph from "@phosphor-icons/react/dist/ssr";
import type { Storefront } from "@/lib/storefronts";
import { productLines } from "@/lib/productLines";
import type { ViewAd } from "./StoreView";
import { PriceLink } from "./PricesPage";
import { AddToBox, type BoxItem } from "./OrderBox";

// Seções do tema "world": prateleira com o país de cada produto, receitas com a lista do que precisa e entrega.

type Countries = NonNullable<Storefront["countries"]>;
export const boxItem = (a: ViewAd): BoxItem => ({ id: a.id, title: a.title, cents: a.priceCents, img: a.images[0] });
const Origin = ({ from, countries }: { from?: string; countries: Countries }) => {
  if (!from) return null;
  const c = countries.find((x) => x.name === from);
  return <small className="wd-from">{c && <img src={c.flag} alt="" />}{from}</small>;
};

export function WorldCatalogue({ ads, all, q, title, shop, base, href, countries, kinds, prices, box, empty, children }: {
  ads: ViewAd[]; all: number; q: string; title: string; shop: string; base: string; href: { ad: (id: string) => string; q: (t: string) => string };
  countries: Countries; kinds: { label: string; q: string }[]; prices?: string; box: boolean; empty: string; children?: React.ReactNode;
}) {
  return (
    <section id="catalogue" className="wd-cat">
      <div className="wd-cat-head">
        <h2>{title}</h2>
        <PriceLink href={prices} />
        <form className="sf-search" action={`${base}#catalogue`}>
          <Ph.MagnifyingGlass size={20} />
          <input name="q" placeholder="Search products" aria-label="Search products" defaultValue={kinds.some((k) => k.q === q) ? "" : q} key={q} />
          <button type="submit" className="sf-btn">Search</button>
        </form>
      </div>
      <div className="wd-filters">
        <Link href={`${base}#catalogue`} className={!q ? "on" : undefined}>All {all}</Link>
        {kinds.map((k) => {
          const c = countries.find((x) => x.name === k.label);
          return <Link key={k.q} href={href.q(k.q)} className={q === k.q ? "on" : undefined}>{c && <img src={c.flag} alt="" />}{k.label}</Link>;
        })}
      </div>
      <ul className="wd-grid">
        {ads.map((a) => {
          const d = productLines(a.description);
          return (
            <li key={a.id}>
              <Link href={href.ad(a.id)}>
                <span className="wd-pack">{a.images[0] && <img src={a.images[0]} alt="" loading="lazy" />}</span>
                <Origin from={d.from} countries={countries} />
                <b>{a.title}</b>
              </Link>
              {box && a.priceCents > 0 && <p><AddToBox shop={shop} items={[boxItem(a)]} /></p>}
            </li>
          );
        })}
      </ul>
      {ads.length === 0 && <p className="wd-empty">{empty}</p>}
      {children}
    </section>
  );
}

export function WorldItem({ ad, price, shop, back, countries, box }: { ad: ViewAd; price: string; shop: string; back: string; countries: Countries; box: boolean }) {
  const d = productLines(ad.description);
  return (
    <section id="item" className="wd-item">
      <span className="wd-pack">{ad.images[0] && <img src={ad.images[0]} alt={ad.title} />}</span>
      <div>
        <Origin from={d.from} countries={countries} />
        <h2>{ad.title}</h2>
        <strong>{price}</strong>
        <p>{d.text}</p>
        <div>{box && ad.priceCents > 0 && <AddToBox shop={shop} items={[boxItem(ad)]} label="Add to my box" />}<Link href={back} className="sf-btn-line">Back to all products</Link></div>
      </div>
    </section>
  );
}

export function Dishes({ dishes, ads, shop, href, box }: { dishes: NonNullable<Storefront["dishes"]>; ads: ViewAd[]; shop: string; href: (id: string) => string; box: boolean }) {
  const list = dishes.map((d) => ({ ...d, found: d.needs.flatMap((n) => ads.find((a) => a.title.startsWith(n)) ?? []) })).filter((d) => d.found.length > 0);
  if (list.length === 0) return null;
  return (
    <section className="wd-dishes" aria-labelledby="wd-dishes">
      <h2 id="wd-dishes">What are you cooking tonight?</h2>
      <ul>
        {list.map((d) => (
          <li key={d.name}>
            <img src={d.img} alt="" loading="lazy" style={{ objectPosition: d.pos }} />
            <div>
              <h3>{d.name}</h3>
              <small>{d.country}</small>
              <p>{d.text}</p>
              <ul>{d.found.map((a) => <li key={a.id}><Link href={href(a.id)}>{a.images[0] && <img src={a.images[0]} alt="" loading="lazy" />}<span>{a.title}</span></Link></li>)}</ul>
              {box && <AddToBox shop={shop} items={d.found.map(boxItem)} label={d.found.length > 1 ? `Add all ${d.found.length} to my box` : "Add to my box"} />}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Delivery({ d }: { d: NonNullable<Storefront["delivery"]> }) {
  return (
    <section className="wd-delivery" id="delivery" aria-labelledby="wd-delivery">
      <img src={d.img} alt={d.alt} loading="lazy" />
      <div>
        <h2 id="wd-delivery">{d.title}</h2>
        <dl>{d.items.map((i) => <div key={i.title}><dt>{i.title}</dt><dd>{i.text}</dd></div>)}</dl>
      </div>
    </section>
  );
}

export function Trade({ band, href }: { band: Storefront["band"]; href: string }) {
  return (
    <section className="wd-trade">
      <h2>{band.title}</h2>
      <Link href={href} className="sf-btn">{band.button} <Ph.ArrowRight size={16} weight="bold" /></Link>
    </section>
  );
}
