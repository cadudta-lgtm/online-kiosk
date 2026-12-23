// Churrascaria de rodízio (tema "churrasco"): o fogo de chão, a brasa e a grelha correm por trás da página inteira, e o sinal verde e amarelo da mesa comanda a capa.
import "./churrasco.css";
import Link from "next/link";
import * as Ph from "@phosphor-icons/react/dist/ssr";
import { fontUrl, type Storefront } from "@/lib/storefronts";
import type { Rodizio } from "@/lib/rodizio";
import { externalUrl } from "@/lib/format";
import { framing, productLines } from "@/lib/productLines";
import { CustomerReviews } from "@/components/ReviewList";
import { AddListingCta } from "@/components/AddListingCta";
import { MoreMenu } from "./MoreMenu";
import { HolidayOpen } from "./HolidayOpen";
import { Pic } from "./Pic";
import { PricesPage } from "./PricesPage";
import { SkewerMenu } from "./SkewerMenu";
import { SkewerStage } from "./SkewerStage";
import { Sparks } from "./Sparks";
import { TablePlan } from "./TablePlan";
import { TableTotal } from "./TableTotal";
import type { Live, ViewAd, ViewStore } from "./StoreView";

type Social = "instagram" | "facebook" | "whatsapp" | "tiktok" | "youtube" | "linkedin";

/** Foto de fogo presa à tela enquanto o capítulo passa por cima. */
function Fire({ shot }: { shot: Rodizio["fire"]["ribs"] }) {
  return (
    <div className="mu-wall" aria-hidden="true">
      <img src={shot.img} srcSet={`${shot.sm} 1024w, ${shot.img} 2048w`} sizes="(max-width: 900px) 150vw, 100vw" alt="" loading="lazy" style={{ "--pos": shot.pos, "--mpos": shot.mpos ?? shot.pos } as React.CSSProperties} />
      <Sparks />
    </div>
  );
}

export function ChurrascoView({ store, sf, house, ads, item, heading, chat, base, prices, onPrices, price, href, sp, live, socials }: {
  store: ViewStore; sf: Storefront; house: Rodizio; ads: ViewAd[]; item?: ViewAd; heading: string; chat: string; base: string; prices?: string; onPrices: boolean;
  price: (a: ViewAd) => string; href: (id: string) => string; sp: Record<string, string | string[] | undefined>; live?: Live; socials: readonly (readonly [Social, string])[];
}) {
  const owner = !!live?.owner;
  const home = onPrices ? base : ""; // na página de preços, as âncoras voltam para a primeira página
  const photo = (a: ViewAd) => (a.images[0] ? framing(a.images[0]) : undefined);
  const sweets = house.sweets.flatMap(({ ad, pt }) => { const a = ads.find((x) => x.title === ad); return a ? [{ a, pt }] : []; });
  const known = new Set([...house.sweets, ...house.fares].map((x) => x.ad));
  const extra = ads.filter((a) => !known.has(a.title)); // o que o dono anunciar além do cardápio da casa
  const fares = house.fares.flatMap(({ ad, label }) => { const a = ads.find((x) => x.title === ad); return a && a.priceCents > 0 ? [{ label, cents: a.priceCents }] : []; });
  const links: [string, string][] = [[`${home}#rodizio`, "Rodízio"], [`${home}#menu`, "Menu"], ...(prices ? [[prices, "Prices"] as [string, string]] : []), [`${home}#events`, "Events"], [`${home}#visit`, "Visit"]];
  const colors = sf.logoColors ? { "--logo": sf.logoColors.main, "--logo2": sf.logoColors.second, "--sun": sf.logoColors.sun } : {};
  const list = links.map(([to, label]) => <Link key={to} href={to} aria-current={onPrices && to === prices ? "page" : undefined}>{label}</Link>);

  return (
    <div className={`store sf sf-theme-churrasco sf-own mu${onPrices ? " sf-prices" : ""}`} id="top" style={colors as React.CSSProperties}>
      <link rel="stylesheet" href={fontUrl(sf)} precedence="default" />
      {owner && (
        <div className="sf-owner">
          <span>This is your store page.</span>
          {live?.verification === "APPROVED" && <Link href="/sell">+ Add a listing</Link>}
          <Link href="/store/settings">Customise page</Link>
          <Link href="/store/studio">Design Studio</Link>
        </div>
      )}

      <header className="mu-nav">
        <Link href={base || "#top"} className="mu-brand">{store.logoUrl ? <img src={store.logoUrl} alt={store.name} /> : <b>{store.name}</b>}</Link>
        <nav aria-label={`${store.name} menu`}>{list}</nav>
        <Link href={`${home}#table`} className="mu-btn">{sf.cta}</Link>
        <MoreMenu>{list}</MoreMenu>
      </header>

      {onPrices ? (
        <div className="mu-prices">
          <Fire shot={house.fire.flames} />
          {/* A loja publicada recebe os anúncios do mais novo para o mais antigo; o cardápio segue a ordem em que o dono os criou. */}
          <PricesPage ads={live ? [...ads].reverse() : ads} sf={sf} shop={store.slug} price={price} href={href} home={base || "#top"} chat={`${base}#table`} />
          {fares.length > 0 && <TableTotal fares={fares} book={`${base}#table`} />}
        </div>
      ) : (
        <>
          <SkewerStage shots={house.stage}>
            <h1>{heading}</h1>
            <p>{sf.sub}</p>
            <div className="mu-actions"><a href="#table" className="mu-btn">{sf.cta}</a><HolidayOpen shifts={house.shifts} place="Hood Street" /></div>
          </SkewerStage>

          {item && (
            <section id="item" className="mu-item">
              {photo(item) && <img src={photo(item)!.url} alt="" />}
              <div>
                <h2>{item.title}</h2>
                <p>{productLines(item.description).text}</p>
                <b className="mu-cost">{price(item)}</b>
                <div className="mu-actions"><a href="#table" className="mu-btn">{sf.cta}</a><Link href={prices ?? `${base}#menu`} className="mu-link">All prices</Link></div>
              </div>
            </section>
          )}

          <div className="mu-chapter mu-open">
            <Fire shot={house.fire.ribs} />
            <div className="mu-body">
              <section id="rodizio">
                <h2>You nod. They slice.</h2>
                <p className="mu-lead">That is rodízio: {house.menus[0].list.length} skewers and {house.sides.list.length} sides doing the rounds for {house.minutes} minutes.</p>
                <ol className="mu-steps">{house.steps.map((s) => <li key={s.text}><Pic shot={s} /><p>{s.text}</p></li>)}</ol>
              </section>
            </div>
          </div>

          <div className="mu-chapter mu-left">
            <Fire shot={house.fire.embers} />
            <div className="mu-body">
              <section id="menu">
                <h2>What comes around</h2>
                <SkewerMenu menus={house.menus} sides={house.sides} />
                {prices && <Link href={prices} className="mu-link">Prices for adults and kids <Ph.ArrowRight size={18} weight="bold" /></Link>}
                {owner && <AddListingCta status={live?.verification} count={ads.length} />}
              </section>
            </div>
          </div>

          <section className="mu-after">
            <figure className="mu-drinks"><Pic shot={house.drinks} /><figcaption><h2>Start with a caipirinha, finish with pudim</h2></figcaption></figure>
            {sweets.length > 0 && (
              <ul className="mu-sweets">{sweets.map(({ a, pt }) => <li key={a.id}><Link href={href(a.id)}>{photo(a) && <img src={photo(a)!.url} alt="" style={{ objectPosition: photo(a)!.pos }} loading="lazy" />}<b>{a.title}</b><i lang="pt-BR">{pt}</i></Link></li>)}</ul>
            )}
            {extra.length > 0 && <ul className="mu-extra">{extra.map((a) => <li key={a.id}><Link href={href(a.id)}>{a.title}</Link></li>)}</ul>}
          </section>

          <div className="mu-chapter mu-right">
            <Fire shot={house.fire.steak} />
            <div className="mu-body">
              <section id="table">
                <h2>Your table</h2>
                <TablePlan house={{ shifts: house.shifts, minutes: house.minutes, bookUrl: house.bookUrl }} name={store.name} chat={chat} live={!!live} cta={sf.cta} />
              </section>
            </div>
          </div>

          <section id="events" className="mu-event">
            <Pic shot={house.event} />
            <div><h2>{house.event.title}</h2><p>{house.event.text}</p><a href={`mailto:${house.event.email}?subject=Event%20at%20Tudo%20Bem`} className="mu-btn">Plan an event</a></div>
          </section>

          <div className="mu-chapter mu-left mu-visit">
            <Fire shot={house.fire.grill} />
            <div className="mu-body">
              <section id="visit">
                <h2>{house.address}</h2>
                <div className="mu-facts">
                  <div>
                    <dl>{house.hours.map((x) => <div key={x.days}><dt>{x.days}</dt><dd>{x.times.map((t) => <span key={t}>{t}</span>)}</dd></div>)}</dl>
                    <p>Hours can change on public holidays.</p>
                  </div>
                  <div className="mu-ways">
                    <a href={house.map} target="_blank" rel="noopener noreferrer"><Ph.MapPin size={22} weight="fill" /> Directions</a>
                    <a href={`tel:${house.tel}`}><Ph.Phone size={22} weight="fill" /> {house.phone}</a>
                    <a href={house.giftUrl} target="_blank" rel="noopener noreferrer"><Ph.Gift size={22} weight="fill" /> Gift cards</a>
                  </div>
                </div>
                <div className="mu-home"><h3>{house.order.title}</h3><p>{house.order.text}</p><a href={house.order.url} target="_blank" rel="noopener noreferrer" className="mu-link">Order online</a></div>
              </section>
              <footer id="contact" className="mu-end">
                {store.logoUrl && <img src={store.logoUrl} alt="" loading="lazy" />}
                <div>
                  <a href="#table" className="mu-btn">{sf.cta}</a>
                  <div className="mu-links">
                    {live && <Link href={chat}>Chat on Kiosk</Link>}
                    {socials.filter(([k]) => store[k]).map(([k, label]) => <a key={k} href={externalUrl(store[k])!} target="_blank" rel="noopener noreferrer">{label}</a>)}
                    {store.website && <a href={externalUrl(store.website)!} target="_blank" rel="noopener noreferrer">Official website</a>}
                    {live && <Link href={`${base}/card`}>Business card</Link>}
                  </div>
                </div>
              </footer>
            </div>
          </div>

          {live && <div className="box" id="reviews"><CustomerReviews sellerId={live.userId} basePath={base} searchParams={sp} /></div>}
          {live && !owner && (
            <p className="mu-report">
              Store names, logos and business cards are published by the seller. Something wrong or copied from your brand?{" "}
              <Link href={`/report?store=${store.slug}`}>Report this store</Link>
            </p>
          )}
        </>
      )}
    </div>
  );
}
