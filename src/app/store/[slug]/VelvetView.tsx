// Página de estúdio de depilação (tema "velvet"): a recepção de veludo laranja na capa, os serviços em fotos, a visita montada pelo cliente, os preços em página à parte (/prices) e as cabines pretas e douradas do bronzeamento.
import "./velvet.css";
import Link from "next/link";
import * as Ph from "@phosphor-icons/react/dist/ssr";
import type { Storefront } from "@/lib/storefronts";
import { THEME_FONT_URL } from "@/lib/storefronts";
import type { Salon } from "@/lib/salons";
import { externalUrl, formatPrice } from "@/lib/format";
import { CustomerReviews } from "@/components/ReviewList";
import { AddListingCta } from "@/components/AddListingCta";
import { PriceList } from "./PriceList";
import { PlanVisit } from "./PlanVisit";
import { StudioOpen } from "./StudioOpen";
import type { Live, ViewAd, ViewStore } from "./StoreView";

type Social = "instagram" | "facebook" | "whatsapp" | "tiktok" | "youtube" | "linkedin";

export function VelvetView({ store, sf, salon, ads, heading, chat, base, sp, view, live, socials }: {
  store: ViewStore; sf: Storefront; salon: Salon; ads: ViewAd[]; heading: string; chat: string; base: string;
  sp: Record<string, string | string[] | undefined>; view?: "prices"; live?: Live; socials: readonly (readonly [Social, string])[];
}) {
  const owner = !!live?.owner;
  // O preço do anúncio manda; os anúncios que não estão na lista aparecem depois dela.
  const priced = new Map(ads.filter((a) => a.priceCents > 0).map((a) => [a.title, a.priceCents / 100]));
  const menus = salon.menus.map((m) => ({ ...m, groups: m.groups.map((g) => ({ ...g, items: g.items.map((x) => (x.ad && priced.has(x.ad) ? { ...x, price: priced.get(x.ad)! } : x)) })) }));
  const known = new Set([...salon.menus.flatMap((m) => m.groups.flatMap((g) => g.items.map((x) => x.ad))), "Full body spray tan"]);
  const packs = salon.tan.packs.map((p) => (p.count === 1 && priced.has("Full body spray tan") ? { ...p, price: priced.get("Full body spray tan")! } : p));
  const extra = ads.filter((a) => !known.has(a.title));
  const { studios, open, closed, growth } = salon;
  // Regra do Carlos: nenhum preço na primeira página. A lista fica em /prices, com o desenho desta loja; na visita, o preço só aparece quando o cliente escolhe.
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const priceView = view === "prices", home = priceView ? base || "/" : "", pricesUrl = `${base}/prices`;

  return (
    <div className="store sf sf-theme-velvet sf-own" id="top">
      <link rel="stylesheet" href={THEME_FONT_URL.velvet} precedence="default" />
      {owner && (
        <div className="sf-owner">
          <span>This is your store page.</span>
          {live?.verification === "APPROVED" && <Link href="/sell">+ Add a listing</Link>}
          <Link href="/store/settings">Customise page</Link>
          <Link href="/store/studio">Design Studio</Link>
        </div>
      )}
      <header className="vl-nav">
        <Link href={base || "#top"} className="vl-brand" aria-label={store.name}>{store.logoUrl ? <img src={store.logoUrl} alt={store.name} /> : <b>{store.name}</b>}</Link>
        <nav aria-label={`${store.name} menu`}>
          <Link href={pricesUrl} aria-current={priceView ? "page" : undefined}>Prices</Link>
          <a href={`${home}#tan`}>Spray tan</a>
          <a href={`${home}#first`}>First visit</a>
          <a href={`${home}#visit`}>Studios</a>
        </nav>
        <a href={`${home}#book`} className="vl-btn">Book</a>
      </header>

      {priceView ? (
        <PriceList key={one("list")} menus={menus} packs={packs} studios={studios} tanStudio={salon.tan.studio} start={one("list")} book={base || "/"}
          extra={extra.map((a) => ({ id: a.id, title: a.title, text: a.description.split("\n")[0], price: a.priceCents ? formatPrice(a.priceCents) : "Ask", href: live ? `/listing/${a.id}` : undefined }))} />
      ) : (<>
      <section className="vl-hero">
        <img src={salon.hero.img} alt={salon.hero.alt} width={1903} height={1718} />
        <div>
          <h1>{heading}</h1>
          <p>{sf.sub}</p>
          <div className="vl-actions">
            <a href="#book" className="vl-btn">{sf.cta}</a>
            <a href="#first" className="vl-link">First time waxing?</a>
          </div>
          <StudioOpen open={open} closed={closed} />
        </div>
      </section>

      <section id="services" className="vl-serv" aria-labelledby="vl-serv-h">
        <div className="vl-serv-top">
          <div>
            <h2 id="vl-serv-h">{salon.services.title}</h2>
            <p>{salon.services.text}</p>
            <a href="#book" className="vl-btn">Choose your services</a>
          </div>
          <img src={salon.services.lead.img} alt={salon.services.lead.alt} width={salon.services.lead.w} height={salon.services.lead.h} />
        </div>
        <div className="vl-serv-band">
          <ul>{salon.services.photos.map((p) => <li key={p.label} style={{ "--r": p.w / p.h } as React.CSSProperties}><a href="#book" data-tab={p.tab}><img src={p.img} alt={p.alt} width={p.w} height={p.h} loading="lazy" /><b>{p.label}</b></a></li>)}</ul>
        </div>
      </section>

      <PlanVisit salon={{ studios, open, closed, growth, menus, tan: { studio: salon.tan.studio, packs } }} name={store.name} chat={chat} live={!!live} start={one("tab")} />

      {extra.length > 0 && (
        <section className="vl-extra vl-sand" aria-label="More from the studio">
          <h2>More from the studio</h2>
          <ul>{extra.map((a) => <li key={a.id}><Link href={live ? `/listing/${a.id}` : pricesUrl}><span><b>{a.title}</b><small>{a.description.split("\n")[0]}</small></span></Link></li>)}</ul>
        </section>
      )}

      {owner && <AddListingCta status={live?.verification} count={ads.length} />}

      <section className="vl-rooms">
        <div><h2>{salon.rooms.title}</h2><p>{salon.rooms.text}</p></div>
        <ul>{salon.rooms.photos.map((p) => <li key={p.img} style={{ "--r": p.w / p.h } as React.CSSProperties}><img src={p.img} alt={p.alt} width={p.w} height={p.h} loading="lazy" /></li>)}</ul>
      </section>

      <section id="tan" className="vl-tan">
        <span className="vl-wave" aria-hidden="true" />
        <div className="vl-tan-in">
          <img className="vl-booths" src={salon.tan.photos[0].img} alt={salon.tan.photos[0].alt} width={1024} height={1088} loading="lazy" />
          <div>
            <h2>{salon.tan.title}</h2>
            <p>{salon.tan.text}</p>
            <div className="vl-actions">
              <a href="#book" className="vl-btn" data-pick="tan1">Add a spray tan</a>
              <Link href={`${pricesUrl}?list=tan`} className="vl-link">Tan prices and packs</Link>
            </div>
          </div>
          <div className="vl-tan-tips">
            <h3>Before your tan</h3>
            <ul>{salon.tan.tips.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
          <img src={salon.tan.photos[1].img} alt={salon.tan.photos[1].alt} width={1024} height={683} loading="lazy" />
        </div>
      </section>

      <section id="first" className="vl-first">
        <div className="vl-first-top">
          <img src={salon.first.img} alt={salon.first.alt} width={2800} height={1866} loading="lazy" />
          <div>
            <h2>{salon.first.title}</h2>
            <h3>Before you come</h3>
            <ul>{salon.first.before.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        </div>
        <div className="vl-first-more">
          <div><h3>For 24 hours after</h3><ul>{salon.first.after.map((t) => <li key={t}>{t}</li>)}</ul></div>
          {sf.faq && <div className="vl-faq">{sf.faq.map((f) => <details key={f.q}><summary>{f.q}<Ph.Plus size={18} aria-hidden="true" /></summary><p>{f.a}</p></details>)}</div>}
        </div>
      </section>

      <section id="about" className="vl-people">
        <div>
          <h2>{salon.people.title}</h2>
          <p>{salon.people.text}</p>
          <h3>{salon.people.pet.name}</h3>
          <p>{salon.people.pet.text}</p>
        </div>
        <img src={salon.people.img} alt={salon.people.alt} width={1563} height={2344} loading="lazy" />
      </section>

      <section id="visit" className="vl-visit">
        <h2>Two studios in Auckland</h2>
        <div className="vl-studios">
          {studios.map((s) => (
            <address key={s.id}>
              <h3>{s.name}</h3>
              <p><b>{s.spot}</b><br />{s.address}</p>
              <div className="vl-actions">
                <a href="#book" className="vl-btn" data-studio={s.id}>Book at {s.name}</a>
                <a href={s.map} target="_blank" rel="noopener noreferrer" className="vl-link">Directions</a>
              </div>
            </address>
          ))}
          <div>
            <h3>Hours</h3>
            <StudioOpen open={open} closed={closed} />
            <dl>{salon.hours.map((h) => <div key={h.days}><dt>{h.days}</dt><dd>{h.times}</dd></div>)}</dl>
          </div>
        </div>
        <ul className="vl-rules">{salon.rules.map((r) => <li key={r.title}><b>{r.title}</b> {r.text}</li>)}</ul>
        <div id="contact" className="vl-links">
          {live && <Link href={chat}><Ph.ChatsCircle size={20} weight="fill" /> Chat on Kiosk</Link>}
          <a href={`tel:${salon.tel}`}><Ph.Phone size={20} /> {salon.phone}</a>
          <a href={`mailto:${salon.email}`}><Ph.EnvelopeSimple size={20} /> {salon.email}</a>
          {socials.filter(([k]) => store[k]).map(([k, label]) => <a key={k} href={externalUrl(store[k])!} target="_blank" rel="noopener noreferrer">{label}</a>)}
          {store.website && <a href={externalUrl(store.website)!} target="_blank" rel="noopener noreferrer">Official website</a>}
          {live && <Link href={`${base}/card`}>Business card</Link>}
        </div>
      </section>

      </>)}

      {live && !priceView && <div className="box" id="reviews"><CustomerReviews sellerId={live.userId} basePath={base} searchParams={sp} /></div>}
      {live && !owner && (
        <p className="vl-report">
          Store names, logos and business cards are published by the seller. Something wrong or copied from your brand?{" "}
          <Link href={`/report?store=${store.slug}`}>Report this store</Link>
        </p>
      )}
    </div>
  );
}
