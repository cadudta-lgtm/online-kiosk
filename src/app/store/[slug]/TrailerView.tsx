// Trailer de comida (tema "trailer"): a página passa do fim de tarde à noite, com os produtos recortados soltos sobre o céu.
import "./trailer.css";
import Link from "next/link";
import * as Ph from "@phosphor-icons/react/dist/ssr";
import { fontUrl, type Storefront } from "@/lib/storefronts";
import type { Shot, Trailer } from "@/lib/trailer";
import { externalUrl } from "@/lib/format";
import { framing, productLines } from "@/lib/productLines";
import { CustomerReviews } from "@/components/ReviewList";
import { AddListingCta } from "@/components/AddListingCta";
import { PricesPage } from "./PricesPage";
import { TrailerBooking } from "./TrailerBooking";
import { TrailerCut } from "./TrailerCut";
import { TrailerLights } from "./TrailerLights";
import { TrailerMenu } from "./TrailerMenu";
import { TrailerOrder } from "./TrailerOrder";
import { TrailerRig } from "./TrailerRig";
import { TrailerSky } from "./TrailerSky";
import { TrailerStage } from "./TrailerStage";
import type { Live, ViewAd, ViewStore } from "./StoreView";

type Social = "instagram" | "facebook" | "whatsapp" | "tiktok" | "youtube" | "linkedin";
const Pic = ({ shot }: { shot: Shot }) => <img src={shot.img} alt={shot.alt} style={{ objectPosition: shot.pos }} loading="lazy" />;

export function TrailerView({ store, sf, rig: t, ads, item, heading, chat, base, prices, onPrices, price, href, sp, live, socials }: {
  store: ViewStore; sf: Storefront; rig: Trailer; ads: ViewAd[]; item?: ViewAd; heading: string; chat: string; base: string; prices?: string; onPrices: boolean;
  price: (a: ViewAd) => string; href: (id: string) => string; sp: Record<string, string | string[] | undefined>; live?: Live; socials: readonly (readonly [Social, string])[];
}) {
  const owner = !!live?.owner;
  const home = onPrices ? base : ""; // na página de preços, as âncoras voltam para a primeira página
  const cents = Object.fromEntries(ads.map((a) => [a.title, a.priceCents]));
  const known = new Set([...t.sizes, ...t.smoothies, ...t.more].map((x) => x.ad));
  const extra = ads.filter((a) => a.kind === "PRODUCT" && !known.has(a.title) && !a.title.startsWith("Purple Tub")); // o que o dono anunciar além do cardápio
  const links: [string, string][] = [[`${home}#menu`, "Bowls"], [`${home}#smoothies`, "Smoothies"], ...(prices ? [[prices, "Prices"] as [string, string]] : []), [`${home}#story`, "Story"], [`${home}#events`, "Events"], [`${home}#find-us`, "Find us"]];
  const list = links.map(([to, label]) => <Link key={to} href={to} aria-current={onPrices && to === prices ? "page" : undefined}>{label}</Link>);
  const colors = { "--logo": sf.logoColors?.main, "--logo2": sf.logoColors?.second, "--sun": sf.logoColors?.sun };

  return (
    <div className={`store sf sf-theme-trailer sf-own tk${onPrices ? " sf-prices" : ""}`} id="top" style={colors as React.CSSProperties}>
      <link rel="stylesheet" href={fontUrl(sf)} precedence="default" />
      <TrailerSky sky={t.sky} />
      {owner && (
        <div className="sf-owner">
          <span>This is your store page.</span>
          {live?.verification === "APPROVED" && <Link href="/sell">+ Add a listing</Link>}
          <Link href="/store/settings">Customise page</Link>
          <Link href="/store/studio">Design Studio</Link>
        </div>
      )}

      <header className="tk-nav">
        <Link href={base || "#top"} className="tk-brand">{store.logoUrl ? <img src={store.logoUrl} alt={store.name} /> : <b>{store.name}</b>}</Link>
        <nav aria-label={`${store.name} menu`}>{list}</nav>
        <Link href={`${home}#events`} className="tk-btn">{sf.cta}</Link>
        <TrailerMenu>{list}</TrailerMenu>
      </header>

      {onPrices ? (
        // A loja publicada recebe os anúncios do mais novo para o mais antigo; o cardápio segue a ordem em que o dono os criou.
        <PricesPage ads={live ? [...ads].reverse() : ads} sf={sf} shop={store.slug} price={price} href={href} home={base || "#top"} chat={`${base}#events`} />
      ) : (
        <>
          <section className="tk-hero">
            <TrailerLights />
            <div>
              <h1>{heading}</h1>
              <p>{sf.sub}</p>
              <div className="tk-actions"><a href="#menu" className="tk-btn">Build your bowl</a><a href="#find-us" className="tk-link">Find the trailer</a></div>
            </div>
            <TrailerStage sizes={t.sizes} />
          </section>

          {item && (
            <section id="item" className="tk-glass tk-item">
              {item.images[0] && <img src={framing(item.images[0]).url} alt="" />}
              <div>
                <h2>{item.title}</h2>
                <p>{productLines(item.description).text}</p>
                <b>{price(item)}</b>
                <div className="tk-actions"><a href={item.kind === "SERVICE" ? "#events" : "#menu"} className="tk-btn">{item.kind === "SERVICE" ? sf.cta : "Build your order"}</a>{prices && <Link href={prices} className="tk-link">All prices</Link>}</div>
              </div>
            </section>
          )}

          <TrailerOrder menu={{ sizes: t.sizes, comesWith: t.comesWith, plainAd: t.plainAd, extras: t.extras, smoothies: t.smoothies, smoothieNote: t.smoothieNote, mix: t.mix, smoothieShot: t.smoothieShot }} prices={cents} name={store.name} chat={chat} live={!!live} />

          <section className="tk-shots" aria-label="At the trailer">{t.slides.map((x) => <Pic key={x.img} shot={x} />)}</section>

          <section className="tk-home">
            {t.more.map((m) => { const a = ads.find((x) => x.title === m.ad); const inside = <>{m.shot && <Pic shot={m.shot} />}{m.cut && <TrailerCut cut={m.cut} id="more" alt={m.title} />}<div><h2>{m.title}</h2><p>{m.text}</p></div></>; return a ? <Link key={m.ad} href={href(a.id)}>{inside}</Link> : <div key={m.ad}>{inside}</div>; })}
          </section>
          {extra.length > 0 && <ul className="tk-extra">{extra.map((a) => <li key={a.id}><Link href={href(a.id)}>{a.images[0] && <img src={framing(a.images[0]).url} alt="" loading="lazy" />}{a.title}</Link></li>)}</ul>}
          {owner && <AddListingCta status={live?.verification} count={ads.length} />}

          <section id="story" className="tk-story">
            <Pic shot={t.owners} />
            <div><h2>{t.story.title}</h2>{t.story.text.map((x) => <p key={x}>{x}</p>)}</div>
          </section>

          <section className="tk-facts">
            <div>
              <h2>Know what you&rsquo;re eating</h2>
              <a href={t.factsUrl} target="_blank" rel="noopener noreferrer" className="tk-link">Nutrition table <Ph.ArrowUpRight size={18} weight="bold" /></a>
            </div>
            <dl>{t.facts.map((f) => <div key={f.title}><dt>{f.title}</dt><dd>{f.text}</dd></div>)}</dl>
          </section>

          <section id="events" className="tk-events">
            <div className="tk-road"><TrailerLights /><h2>We&rsquo;ll drive the açaí to you</h2><TrailerRig rig={t.rig} alt={`The ${store.name} trailer`} /></div>
            <div className="tk-glass">
              <p className="tk-lead">{t.eventText}</p>
              <TrailerBooking events={t.events} name={store.name} chat={chat} live={!!live} cta={sf.cta} />
            </div>
          </section>

          <section id="find-us" className="tk-find">
            <h2>Where is the trailer today?</h2>
            <p>It moves around {t.area}&rsquo;s markets, festivals and events. The latest stop is always on Instagram.</p>
            <div className="tk-ways">
              {store.instagram && <a href={externalUrl(store.instagram)!} target="_blank" rel="noopener noreferrer"><Ph.InstagramLogo size={30} weight="bold" /><span><b>See today&rsquo;s stop</b>@purplevibes.acai</span></a>}
              <a href={`tel:${t.tel}`}><Ph.Phone size={30} weight="bold" /><span><b>Call</b>{t.phone}</span></a>
              <a href={`mailto:${t.email}`}><Ph.EnvelopeSimple size={30} weight="bold" /><span><b>Email</b>{t.email}</span></a>
            </div>
          </section>

          <footer id="contact" className="tk-end">
            {store.logoUrl && <img src={store.logoUrl} alt="" loading="lazy" />}
            <div>
              {live && <Link href={chat}>Chat on Kiosk</Link>}
              {socials.filter(([k]) => store[k]).map(([k, label]) => <a key={k} href={externalUrl(store[k])!} target="_blank" rel="noopener noreferrer">{label}</a>)}
              {store.website && <a href={externalUrl(store.website)!} target="_blank" rel="noopener noreferrer">Official website</a>}
              {live && <Link href={`${base}/card`}>Business card</Link>}
            </div>
          </footer>

          {live && <div className="box" id="reviews"><CustomerReviews sellerId={live.userId} basePath={base} searchParams={sp} /></div>}
          {live && !owner && (
            <p className="tk-report">
              Store names, logos and business cards are published by the seller. Something wrong or copied from your brand?{" "}
              <Link href={`/report?store=${store.slug}`}>Report this store</Link>
            </p>
          )}
        </>
      )}
    </div>
  );
}
