// Hamburgueria do sul do Brasil (tema "pampa"): o pôr do sol nos campos corre atrás da página, e o sol volta atrás do hambúrguer.
import "./pampa.css";
import Link from "next/link";
import * as Ph from "@phosphor-icons/react/dist/ssr";
import { fontUrl, type Storefront } from "@/lib/storefronts";
import type { Pampa, Shot } from "@/lib/pampa";
import { externalUrl } from "@/lib/format";
import { framing, productLines } from "@/lib/productLines";
import { CustomerReviews } from "@/components/ReviewList";
import { AddListingCta } from "@/components/AddListingCta";
import { PampaMenu } from "./PampaMenu";
import { PampaNights } from "./PampaNights";
import { PampaOrder } from "./PampaOrder";
import { PampaXis } from "./PampaXis";
import type { Live, ViewAd, ViewStore } from "./StoreView";

type Social = "instagram" | "facebook" | "whatsapp" | "tiktok" | "youtube" | "linkedin";
const Pic = ({ shot }: { shot: Shot }) => <img src={shot.img} alt={shot.alt} style={{ objectPosition: shot.pos }} loading="lazy" />;

export function PampaView({ store, sf, pampa: t, ads, item, heading, chat, base, prices, price, href, sp, live, socials }: {
  store: ViewStore; sf: Storefront; pampa: Pampa; ads: ViewAd[]; item?: ViewAd; heading: string; chat: string; base: string; prices?: string;
  price: (a: ViewAd) => string; href: (id: string) => string; sp: Record<string, string | string[] | undefined>; live?: Live; socials: readonly (readonly [Social, string])[];
}) {
  const owner = !!live?.owner;
  const dishes = t.dishes.filter((d) => ads.some((a) => a.title === d.ad)); // o dono tira um prato do cardápio apagando o anúncio
  const extra = ads.filter((a) => !t.dishes.some((d) => d.ad === a.title));
  const list = <><a href="#menu">Menu</a>{prices && <Link href={prices}>Prices</Link>}<a href="#xis">The xis</a><a href="#story">Story</a><a href="#find-us">Find us</a></>;
  const colors = { "--logo": sf.logoColors?.main, "--logo2": sf.logoColors?.second };
  const brand = store.logoUrl ? <img src={store.logoUrl} alt={store.name} /> : <b>{store.name}</b>;

  return (
    <div className="store sf sf-theme-pampa sf-own pa" id="top" style={colors as React.CSSProperties}>
      <link rel="stylesheet" href={fontUrl(sf)} precedence="default" />
      <picture className="pa-scene"><source media="(max-width: 640px)" srcSet={t.scene.sm} /><img src={t.scene.img} alt="" /></picture>
      {owner && (
        <div className="sf-owner">
          <span>This is your store page.</span>
          {live?.verification === "APPROVED" && <Link href="/sell">+ Add a listing</Link>}
          <Link href="/store/settings">Customise page</Link>
          <Link href="/store/studio">Design Studio</Link>
        </div>
      )}

      <header className="pa-nav">
        <Link href={base || "#top"} className="pa-brand">{brand}</Link>
        <nav aria-label={`${store.name} menu`}>{list}</nav>
        <a href={`tel:${t.tel}`} className="pa-btn pa-call"><Ph.Phone size={20} weight="bold" /> <span>{t.phone}</span></a>
        <PampaMenu>{list}</PampaMenu>
      </header>

      <section className="pa-hero">
        <h1>{heading}</h1>
        <div>
          <p>{sf.sub}</p>
          <div className="pa-actions"><a href="#menu" className="pa-btn">{sf.cta}</a><a href="#find-us" className="pa-link">Find the trailer</a></div>
        </div>
      </section>

      {item && (
        <section id="item" className="pa-item">
          {item.images[0] && <img src={framing(item.images[0]).url} alt="" />}
          <div>
            <h2>{item.title}</h2>
            <p>{productLines(item.description).text}</p>
            <b>{price(item)}</b>
            <a href="#menu" className="pa-btn">{sf.cta}</a>
          </div>
        </section>
      )}

      <section id="menu" className="pa-menu">
        <header><h2>{t.menuTitle}</h2><p>{t.menuText}</p></header>
        <PampaOrder dishes={dishes} name={store.name} chat={chat} live={!!live} phone={t.phone} tel={t.tel} />
        {extra.length > 0 && <ul className="pa-extra">{extra.map((a) => <li key={a.id}><Link href={href(a.id)}>{a.title}</Link></li>)}</ul>}
        {owner && <AddListingCta status={live?.verification} count={ads.length} />}
      </section>

      <section id="xis" className="pa-xis">
        <PampaXis layers={t.xis.layers} />
        <div><h2>{t.xis.title}</h2>{t.xis.text.map((x) => <p key={x}>{x}</p>)}</div>
      </section>

      <section className="pa-sauce">
        {t.sauce.shots.map((x) => <Pic key={x.img} shot={x} />)}
        <div><h2>{t.sauce.title}</h2><p>{t.sauce.text}</p></div>
      </section>

      <section id="story" className={`pa-story${t.story.shot ? "" : " plain"}`}>
        {t.story.shot && <Pic shot={t.story.shot} />}
        <div>
          <h2>{t.story.title}</h2>
          {t.story.text.map((x) => <p key={x}>{x}</p>)}
          <a href={t.story.source.url} target="_blank" rel="noopener noreferrer" className="pa-link">{t.story.source.label} <Ph.ArrowUpRight size={18} weight="bold" /></a>
        </div>
      </section>

      <section id="find-us" className={`pa-find${t.visit.shot ? "" : " plain"}`}>
        {t.visit.shot && <Pic shot={t.visit.shot} />}
        <div>
          <h2>{t.visit.title}</h2>
          <PampaNights nights={t.nights} />
          <p className="pa-where"><b>{t.days}</b>{t.visit.address}</p>
          <p>{t.visit.text}</p>
          <div className="pa-actions">
            <a href={`tel:${t.tel}`} className="pa-btn"><Ph.Phone size={20} weight="bold" /> Call {t.phone}</a>
            <a href={t.visit.map} target="_blank" rel="noopener noreferrer" className="pa-link">Get directions <Ph.ArrowUpRight size={18} weight="bold" /></a>
          </div>
        </div>
      </section>

      <footer id="contact" className="pa-end">
        <span className="pa-brand">{brand}</span>
        <div>
          {live && <Link href={chat}>Chat on Kiosk</Link>}
          <a href={`mailto:${t.email}`}>{t.email}</a>
          {socials.filter(([k]) => store[k]).map(([k, label]) => <a key={k} href={externalUrl(store[k])!} target="_blank" rel="noopener noreferrer">{label}</a>)}
          <a href={t.reviews} target="_blank" rel="noopener noreferrer">Tripadvisor reviews</a>
          {store.website && <a href={externalUrl(store.website)!} target="_blank" rel="noopener noreferrer">Official website</a>}
          {live && <Link href={`${base}/card`}>Business card</Link>}
        </div>
      </footer>

      {live && <div className="box" id="reviews"><CustomerReviews sellerId={live.userId} basePath={base} searchParams={sp} /></div>}
      {live && !owner && (
        <p className="pa-report">
          Store names, logos and business cards are published by the seller. Something wrong or copied from your brand?{" "}
          <Link href={`/report?store=${store.slug}`}>Report this store</Link>
        </p>
      )}
    </div>
  );
}
