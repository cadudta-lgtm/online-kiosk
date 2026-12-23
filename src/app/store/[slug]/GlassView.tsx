// Página de empresa de limpeza (tema "glass"): vidro embaçado que se limpa na capa, tipos de limpeza, cômodo por cômodo, pedido de orçamento e bairros.
// Os preços ficam só na página separada (?view=prices), nunca na primeira.
import "./glass.css";
import Link from "next/link";
import { Plus } from "@phosphor-icons/react/dist/ssr";
import type { Storefront } from "@/lib/storefronts";
import { THEME_FONT_URL } from "@/lib/storefronts";
import type { Clean, Cleaner } from "@/lib/cleaners";
import { externalUrl, formatPrice } from "@/lib/format";
import { CustomerReviews } from "@/components/ReviewList";
import { AddListingCta } from "@/components/AddListingCta";
import { CleanQuote } from "./CleanQuote";
import { RoomByRoom } from "./RoomByRoom";
import { WipeGlass } from "./WipeGlass";
import type { Live, ViewAd, ViewStore } from "./StoreView";

type Social = "instagram" | "facebook" | "whatsapp" | "tiktok" | "youtube" | "linkedin";

const Card = ({ c }: { c: Clean }) => (
  <li style={{ "--r": c.photo.w / c.photo.h } as React.CSSProperties}>
    <a href="#quote" data-clean={c.id}>
      <img src={c.photo.img} alt={c.photo.alt} width={c.photo.w} height={c.photo.h} loading="lazy" />
      <span><b>{c.name}</b><small>{c.text}</small></span>
    </a>
  </li>
);

export function GlassView({ store, sf, cleaner, ads, heading, chat, base, sp, live, socials }: {
  store: ViewStore; sf: Storefront; cleaner: Cleaner; ads: ViewAd[]; heading: string; chat: string; base: string;
  sp: Record<string, string | string[] | undefined>; live?: Live; socials: readonly (readonly [Social, string])[];
}) {
  const owner = !!live?.owner;
  const prices = sp.view === "prices";
  const home = prices ? base || "?" : ""; // na página de preços, os atalhos voltam para a primeira página
  const pricesHref = `${base}?view=prices`;
  const known = new Set(cleaner.cleans.map((c) => c.ad));
  const extra = ads.filter((a) => !known.has(a.title)); // o que o dono anunciar além da lista
  const { cleans, suburbs, days } = cleaner;

  return (
    <div className="store sf sf-theme-glass sf-own" id="top" style={{ "--ink": cleaner.colors.ink, "--pop": cleaner.colors.pop } as React.CSSProperties}>
      <link rel="stylesheet" href={THEME_FONT_URL.glass} precedence="default" />
      {owner && (
        <div className="sf-owner">
          <span>This is your store page.</span>
          {live?.verification === "APPROVED" && <Link href="/sell">+ Add a listing</Link>}
          <Link href="/store/settings">Customise page</Link>
          <Link href="/store/studio">Design Studio</Link>
        </div>
      )}
      <header className="gs-nav">
        <Link href={base || "?"} className="gs-brand" aria-label={store.name}>{store.logoUrl ? <img src={store.logoUrl} alt={store.name} /> : <b>{store.name}</b>}</Link>
        <nav aria-label={`${store.name} menu`}>
          <a href={`${home}#cleans`}>Services</a>
          <a href={`${home}#included`}>What’s included</a>
          <a href={`${home}#suburbs`}>Suburbs</a>
          <Link href={pricesHref} aria-current={prices ? "page" : undefined}>Prices</Link>
        </nav>
        <a href={`${home}#quote`} className="gs-btn">Free quote</a>
      </header>

      {prices ? (
        <section className="gs-in gs-prices">
          <h1>Prices</h1>
          <ul>
            {cleans.map((c) => (
              <li key={c.id}>
                <div><h2>{c.name}</h2><p>{c.text}</p></div>
                <p className="gs-price">{c.price ?? "By quote"}{c.note && <small>{c.note}</small>}</p>
                <a href={`${base}?clean=${c.id}#quote`} className="gs-link">Get a quote</a>
              </li>
            ))}
            {extra.map((a) => <li key={a.id}><div><h2>{a.title}</h2></div><p className="gs-price">{a.priceCents ? formatPrice(a.priceCents) : "By quote"}</p><a href={live ? `/listing/${a.id}` : `${base}#quote`} className="gs-link">{live ? "See the listing" : "Get a quote"}</a></li>)}
          </ul>
          <div className="gs-price-notes">{cleaner.priceNotes.map((n) => <p key={n}>{n}</p>)}</div>
        </section>
      ) : (
        <>
          <section className="gs-hero">
            <div className="gs-hero-text">
              <h1>{heading}</h1>
              <p>{sf.sub}</p>
              <a href="#quote" className="gs-btn">{sf.cta}</a>
            </div>
            <WipeGlass {...cleaner.window} />
          </section>

          <section id="cleans" className="gs-in gs-cleans">
            <h2>Choose your clean</h2>
            <ul>{cleans.slice(0, 3).map((c) => <Card key={c.id} c={c} />)}</ul>
            <ul>{cleans.slice(3).map((c) => <Card key={c.id} c={c} />)}</ul>
            <p><Link href={pricesHref} className="gs-link">See prices</Link></p>
          </section>

          {extra.length > 0 && (
            <section className="gs-in gs-more" aria-label="Also available">
              <h2>Also available</h2>
              <ul>{extra.map((a) => <li key={a.id}><Link href={live ? `/listing/${a.id}` : "#quote"}><b>{a.title}</b><small>{a.description.split("\n")[0]}</small></Link></li>)}</ul>
            </section>
          )}
          {owner && <AddListingCta status={live?.verification} count={ads.length} />}

          <RoomByRoom included={cleaner.included} rooms={cleaner.rooms} />

          <CleanQuote cleaner={{ suburbs, days, cleans: cleans.map(({ id, name, ad, home: h, often, sides }) => ({ id, name, ad, home: h, often, sides })) }} name={store.name} chat={chat} live={!!live} start={typeof sp.clean === "string" ? sp.clean : undefined} />

          <section id="suburbs" className="gs-in gs-suburbs">
            <h2>Where we clean</h2>
            <p>We are based in {suburbs[0]}. Tap your suburb to add it to your quote.</p>
            <ul>{suburbs.map((s) => <li key={s}><a href="#quote" data-suburb={s}>{s}</a></li>)}</ul>
          </section>

          <section id="about" className="gs-about">
            <div className="gs-in">
              <div className="gs-story"><h2>{cleaner.story.title}</h2>{cleaner.story.text.map((t) => <p key={t}>{t}</p>)}</div>
              {sf.faq && <div className="gs-faq"><h2>Good to know</h2>{sf.faq.map((f) => <details key={f.q}><summary>{f.q}<Plus size={20} aria-hidden="true" /></summary><p>{f.a}</p></details>)}</div>}
            </div>
          </section>
        </>
      )}

      <section id="contact" className="gs-contact">
        <div className="gs-in">
          <h2>Come home to a clean house</h2>
          <div className="gs-contact-main">
            <a href={`${home}#quote`} className="gs-btn">{sf.cta}</a>
            {live && <Link href={chat} className="gs-link">Chat on Kiosk</Link>}
          </div>
          <p>{days}</p>
          <div className="gs-contact-links">
            <a href={`tel:${cleaner.tel}`}>{cleaner.phone}</a>
            <a href={`mailto:${cleaner.email}`}>{cleaner.email}</a>
            {socials.filter(([k]) => store[k]).map(([k, label]) => <a key={k} href={externalUrl(store[k])!} target="_blank" rel="noopener noreferrer">{label}</a>)}
            {cleaner.reviews && <a href={cleaner.reviews} target="_blank" rel="noopener noreferrer">Google reviews</a>}
            {store.website && <a href={externalUrl(store.website)!} target="_blank" rel="noopener noreferrer">Official website</a>}
            {live && <Link href={`${base}/card`}>Business card</Link>}
          </div>
        </div>
      </section>

      {live && !prices && <div className="box" id="reviews"><CustomerReviews sellerId={live.userId} basePath={base} searchParams={sp} /></div>}
      {live && !owner && (
        <p className="gs-report">
          Store names, logos and business cards are published by the seller. Something wrong or copied from your brand?{" "}
          <Link href={`/report?store=${store.slug}`}>Report this store</Link>
        </p>
      )}
    </div>
  );
}
