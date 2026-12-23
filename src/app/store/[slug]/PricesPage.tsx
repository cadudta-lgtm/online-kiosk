import "./prices.css";
import Link from "next/link";
import * as Ph from "@phosphor-icons/react/dist/ssr";
import type { Storefront } from "@/lib/storefronts";
import { discount, productLines } from "@/lib/productLines";
import { formatPrice } from "@/lib/format";
import { BowlCost } from "./BowlCost";
import { Photo, pack } from "./GlowSections";
import { AddToBox } from "./OrderBox";
import { boxItem } from "./WorldSections";
import type { ViewAd } from "./StoreView";

// Página de preços da loja (/store/[slug]/prices e /preview/[token]/prices). Regra do Carlos, 23/dez/2026:
// "todos os precos de todos os sites fica em uma pagina a parte nunca na primeira pagina".
// Vale para todos os tipos de loja, com as cores, as fontes e a barra de cada uma.

const plain = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** O caminho da primeira página até os preços. Sem nenhum preço na loja, não aparece. */
export const PriceLink = ({ href }: { href?: string }) =>
  href ? <Link href={href} className="sf-price-link">See the prices <Ph.ArrowRight size={14} weight="bold" /></Link> : null;

/** Anúncios separados pelos submenus da loja, cada um no primeiro em que se encaixa. */
function groupAds(ads: ViewAd[], sf: Storefront) {
  let rest = ads;
  const groups: { title: string; ads: ViewAd[] }[] = [];
  for (const it of sf.menus.flatMap((m) => m.items)) {
    const found = rest.filter((a) => plain(`${a.title} ${a.description}`).includes(plain(it.q)));
    if (found.length === 0) continue;
    groups.push({ title: it.label, ads: found });
    rest = rest.filter((a) => !found.includes(a));
  }
  if (rest.length > 0) groups.push({ title: groups.length > 0 ? `More ${sf.noun}` : `All ${sf.noun}`, ads: rest });
  return groups;
}

/** courses: partes já separadas pela própria loja (cardápio de restaurante), no lugar dos submenus. */
export function PricesPage({ ads, courses, sf, shop, price, href, home, chat }: {
  ads: ViewAd[]; courses?: { title: string; note?: string; ads: ViewAd[] }[]; sf: Storefront; shop: string; price: (a: ViewAd) => string; href: (id: string) => string; home: string; chat: string;
}) {
  const groups: { title: string; note?: string; ads: ViewAd[] }[] = courses ?? groupAds(ads, sf);
  const extra = sf.priceGroups ?? [];
  const names = groups.map((g) => g.title), more = extra.map((g) => g.title);
  const titles = courses ? [...names, ...more] : [...more, ...names]; // no restaurante, o cardápio vem antes dos extras
  const written = extra.map((g, i) => (
          <section key={g.title} id={`prices-${(courses ? groups.length : 0) + i + 1}`}>
            <h2>{g.title}</h2>
            {g.note && <p>{g.note}</p>}
            <ul>
              {g.items.map((x) => {
                const row = <><span className="pr-name"><b>{x.name}</b>{x.text && <small>{x.text}</small>}</span><span className="pr-cost"><b>{x.price}</b></span></>;
                return <li key={x.name}>{x.href ? <Link href={x.href} className="pr-row">{row}</Link> : <span className="pr-row">{row}</span>}</li>;
              })}
            </ul>
          </section>
        ));
  const lists = groups.map((g, i) => (
          <section key={g.title} id={`prices-${(courses ? 0 : extra.length) + i + 1}`}>
            <h2>{g.title}</h2>
            {g.note && <p>{g.note}</p>}
            <ul>
              {g.ads.map((a) => {
                const l = productLines(a.description);
                const off = discount(a.priceCents, l.wasCents);
                const from = l.brand ?? l.from ?? (l.course && l.text.split("\n")[0]);
                return (
                  <li key={a.id}>
                    <Link href={href(a.id)} className="pr-row">
                      {a.images[0] && <span className="pr-pic"><Photo src={a.kind === "PRODUCT" && sf.theme === "glow" ? pack(a) : a.images[0]} /></span>}
                      <span className="pr-name"><b>{a.title}</b>{from && <small>{from}</small>}</span>
                      <span className={a.priceCents > 0 ? "pr-cost" : "pr-cost ask"}>
                        <b>{price(a)}</b>
                        {off > 0 && <small><s><span className="sr-only">Was </span>{formatPrice(l.wasCents!)}</s> {off}% off</small>}
                      </span>
                    </Link>
                    {sf.box && a.priceCents > 0 && <AddToBox shop={shop} items={[boxItem(a)]} />}
                  </li>
                );
              })}
            </ul>
          </section>
        ));
  return (
    <>
      <div className="pr-head">
        <Link href={home}><Ph.ArrowLeft size={16} weight="bold" /> Back to the store</Link>
        <h1>Prices</h1>
        <p>{sf.priceNote ?? "All prices are in New Zealand dollars."}</p>
        {titles.length > 2 && <nav aria-label="Price list sections">{titles.map((t, i) => <a key={t} href={`#prices-${i + 1}`}>{t}</a>)}</nav>}
      </div>
      <div className="pr-groups">
        {courses ? <>{lists}{written}</> : <>{written}{lists}</>}
      </div>
      {sf.bowlCost && <BowlCost c={sf.bowlCost} href={chat} all={`${home}?q=${encodeURIComponent(sf.bowlCost.serves)}#catalogue`} />}
      <p className="pr-ask"><span>{courses ? "Ready to eat?" : <>Can&rsquo;t find what you need?</>}</span> <Link href={chat} className="sf-btn">{sf.cta}</Link></p>
    </>
  );
}
