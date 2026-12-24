// Página de grupo de dança e entretenimento (tema "parade"): desfile de fotos na capa, ocasiões, montador de show, fantasias por cor e vídeos.
import "./parade.css";
import Link from "next/link";
import * as Ph from "@phosphor-icons/react/dist/ssr";
import type { Storefront } from "@/lib/storefronts";
import { THEME_FONT_URL } from "@/lib/storefronts";
import type { Troupe } from "@/lib/troupes";
import { externalUrl } from "@/lib/format";
import { CustomerReviews } from "@/components/ReviewList";
import { AddListingCta } from "@/components/AddListingCta";
import { Costumes } from "./Costumes";
import { Parade } from "./Parade";
import { ShowPlanner } from "./ShowPlanner";
import type { Live, ViewAd, ViewStore } from "./StoreView";

type Social = "instagram" | "facebook" | "whatsapp" | "tiktok" | "youtube" | "linkedin";

export function ParadeView({ store, sf, troupe, ads, heading, chat, base, sp, live, socials, pricesHref }: {
  store: ViewStore; sf: Storefront; troupe: Troupe; ads: ViewAd[]; heading: string; chat: string; base: string;
  sp: Record<string, string | string[] | undefined>; live?: Live; socials: readonly (readonly [Social, string])[]; pricesHref?: string;
}) {
  const owner = !!live?.owner;
  const known = new Set(troupe.shows.map((s) => s.ad));
  const extra = ads.filter((a) => !known.has(a.title)); // o que o dono anunciar além dos shows da lista
  const { shows, extras, costumes } = troupe;

  return (
    <div className="store sf sf-theme-parade sf-own" id="top">
      <link rel="stylesheet" href={THEME_FONT_URL.parade} precedence="default" />
      {troupe.backdrop && <div className="pd-sapucai" aria-hidden="true"><img src={troupe.backdrop.img} alt="" /></div>}
      {owner && (
        <div className="sf-owner">
          <span>This is your store page.</span>
          {live?.verification === "APPROVED" && <Link href="/sell">+ Add a listing</Link>}
          <Link href="/store/settings">Customise page</Link>
          <Link href="/store/studio">Design Studio</Link>
        </div>
      )}
      <header className="pd-nav">
        <Link href={base || "#top"} className="pd-brand" aria-label={store.name}>{store.logoUrl ? <img src={store.logoUrl} alt={store.name} /> : <b>{store.name}</b>}</Link>
        <nav aria-label={`${store.name} menu`}>
          <a href="#events">Events</a>
          <a href="#plan">Shows</a>
          <a href="#costumes">Costumes</a>
          <a href="#videos">Videos</a>
          {pricesHref && <Link href={pricesHref}>Prices</Link>}
        </nav>
        <a href="#plan" className="pd-btn">Get a quote</a>
      </header>

      <section className="pd-hero">
        {troupe.backdrop && <img src={troupe.backdrop.img} alt="" className="pd-hero-back" />}
        <div className="pd-hero-text">
          <h1>{heading}</h1>
          <div>
            <p>{sf.sub}</p>
            <a href="#plan" className="pd-btn">{sf.cta}</a>
          </div>
        </div>
        <Parade parade={troupe.parade} />
      </section>

      <section id="events" className="pd-events pd-in">
        {troupe.occasions.map((o) => (
          <article key={o.id}>
            <div className="pd-event-text">
              <h2>{o.name}</h2>
              <div><p>{o.text}</p><a href="#plan" className="pd-link" data-show={o.show}>Plan this show</a></div>
            </div>
            <ul className="pd-row">
              {o.photos.map((p) => <li key={p.img} style={{ "--r": p.w / p.h } as React.CSSProperties}><img src={p.img} alt={p.alt} width={p.w} height={p.h} loading="lazy" /></li>)}
            </ul>
            {o.quote && <blockquote><p>“{o.quote.text}”</p><cite>{o.quote.by}</cite></blockquote>}
          </article>
        ))}
      </section>

      <ShowPlanner troupe={{ shows, extras, costumes }} name={store.name} chat={chat} live={!!live} />

      {extra.length > 0 && (
        <section className="pd-extra pd-in" aria-label="Also available">
          <h2>Also available</h2>
          <ul>{extra.map((a) => <li key={a.id}><Link href={live ? `/listing/${a.id}` : "#plan"}><b>{a.title}</b><small>{a.description.split("\n")[0]}</small><span>{a.priceCents ? "See details" : "Ask for a quote"}</span></Link></li>)}</ul>
        </section>
      )}
      {owner && <AddListingCta status={live?.verification} count={ads.length} />}

      <Costumes costumes={costumes} />

      <section id="videos" className="pd-videos">
        <div className="pd-in">
          <h2>See them move</h2>
          <ul>
            {troupe.videos.map((v) => (
              <li key={v.id}><a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer"><span><img src={v.img} alt="" width={1280} height={720} loading="lazy" /><Ph.PlayCircle size={64} weight="fill" aria-hidden="true" /></span>{v.title}<small> on YouTube</small></a></li>
            ))}
          </ul>
        </div>
      </section>

      <section id="about" className="pd-about pd-in">
        <div>
          <h2>They have danced at</h2>
          <ul>{troupe.worked.map((w) => <li key={w}>{w}</li>)}</ul>
        </div>
        {sf.faq && <div className="pd-faq"><h2>Before you book</h2>{sf.faq.map((f) => <details key={f.q}><summary>{f.q}<Ph.Plus size={20} aria-hidden="true" /></summary><p>{f.a}</p></details>)}</div>}
      </section>

      <section id="contact" className="pd-contact">
        <div className="pd-in">
          <h2>Tell us about your event</h2>
          <div className="pd-contact-main">
            <a href="#plan" className="pd-btn">{sf.cta}</a>
            {live && <Link href={chat} className="pd-link">Chat on Kiosk</Link>}
          </div>
          <div className="pd-contact-links">
            <a href={`tel:${troupe.tel}`}>{troupe.phone}</a>
            <a href={`mailto:${troupe.email}`}>{troupe.email}</a>
            {socials.filter(([k]) => store[k]).map(([k, label]) => <a key={k} href={externalUrl(store[k])!} target="_blank" rel="noopener noreferrer">{label}</a>)}
            {store.website && <a href={externalUrl(store.website)!} target="_blank" rel="noopener noreferrer">Official website</a>}
            {live && <Link href={`${base}/card`}>Business card</Link>}
          </div>
          {troupe.backdrop && <p className="pd-credit"><a href={troupe.backdrop.href} target="_blank" rel="noopener noreferrer">{troupe.backdrop.credit}</a></p>}
        </div>
      </section>

      {live && <div className="box" id="reviews"><CustomerReviews sellerId={live.userId} basePath={base} searchParams={sp} /></div>}
      {live && !owner && (
        <p className="pd-report">
          Store names, logos and business cards are published by the seller. Something wrong or copied from your brand?{" "}
          <Link href={`/report?store=${store.slug}`}>Report this store</Link>
        </p>
      )}
    </div>
  );
}
