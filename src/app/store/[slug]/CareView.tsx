// Página de empresa de limpeza de alto padrão (tema "atrium"): ambientes na capa, serviços, agenda das visitas com pedido de orçamento, regiões e portal do cliente.
import "./care.css";
import Link from "next/link";
import { ArrowUpRight, Plus } from "@phosphor-icons/react/dist/ssr";
import { fontUrl, type Storefront } from "@/lib/storefronts";
import type { CareService, CareTeam } from "@/lib/careTeams";
import { externalUrl } from "@/lib/format";
import { CustomerReviews } from "@/components/ReviewList";
import { AddListingCta } from "@/components/AddListingCta";
import { CareCover } from "./CareCover";
import { CarePlan } from "./CarePlan";
import type { Live, ViewAd, ViewStore } from "./StoreView";

type Social = "instagram" | "facebook" | "whatsapp" | "tiktok" | "youtube" | "linkedin";

const Service = ({ s }: { s: CareService }) => (
  <article id={s.id} className={`at-service at-${s.id}`}>
    <img src={s.photo.img} alt={s.photo.alt} width={s.photo.w} height={s.photo.h} style={{ objectPosition: s.photo.pos }} loading="lazy" />
    <div>
      <h3>{s.name}</h3>
      <p>{s.text}</p>
      <ul className="at-items">{s.items.map((x) => <li key={x}>{x}</li>)}</ul>
      {s.places && <p className="at-places">For {s.places.map((x) => x.toLowerCase()).join(", ").replace(/, ([^,]*)$/, " and $1")}.</p>}
      <a href="#quote" data-service={s.id} className="at-link">Plan this cleaning</a>
    </div>
  </article>
);

export function CareView({ store, sf, care, ads, heading, chat, base, prices, sp, live, socials }: {
  store: ViewStore; sf: Storefront; care: CareTeam; ads: ViewAd[]; heading: string; chat: string; base: string; prices?: string;
  sp: Record<string, string | string[] | undefined>; live?: Live; socials: readonly (readonly [Social, string])[];
}) {
  const owner = !!live?.owner;
  const known = new Set(care.services.map((s) => s.ad));
  const extra = live ? ads.filter((a) => !known.has(a.title)) : []; // o que o dono anunciar além dos três serviços
  const wa = store.whatsapp ? externalUrl(store.whatsapp) ?? undefined : undefined;
  const colors = sf.logoColors ? { "--logo": sf.logoColors.main, "--logo2": sf.logoColors.second ?? sf.logoColors.main, "--sun": sf.logoColors.sun ?? sf.logoColors.main } : {};

  return (
    <div className="store sf sf-theme-atrium sf-own at" id="top" style={colors as React.CSSProperties}>
      <link rel="stylesheet" href={fontUrl(sf)} precedence="default" />
      {owner && (
        <div className="sf-owner">
          <span>This is your store page.</span>
          {live?.verification === "APPROVED" && <Link href="/sell">+ Add a listing</Link>}
          <Link href="/store/settings">Customise page</Link>
          <Link href="/store/studio">Design Studio</Link>
        </div>
      )}
      <header className="at-nav">
        <a href="#top" className="at-brand" aria-label={store.name}>{store.logoUrl && <img src={store.logoUrl} alt="" />}{!(store.logoUrl && sf.wideLogo) && <b>{store.name}</b>}</a>
        <nav aria-label={`${store.name} menu`}>
          <a href="#services">Services</a>
          <a href="#areas">Areas</a>
          {prices && <Link href={prices}>Prices</Link>}
          <a href="#clients">Clients</a>
        </nav>
        <a href="#quote" className="at-btn">Get a quote</a>
      </header>

      <section className="at-hero">
        <div className="at-hero-text">
          <h1>{heading}</h1>
          <p>{sf.sub}</p>
          <div className="at-actions"><a href="#quote" className="at-btn">{sf.cta}</a>{wa && <a href={wa} className="at-link" target="_blank" rel="noopener noreferrer">WhatsApp</a>}</div>
        </div>
        <CareCover services={care.services.map(({ id, name, short, cover }) => ({ id, name, short, cover }))} />
      </section>

      <section id="services" className="at-services">
        <h2 className="at-in">What we look after</h2>
        {care.services.map((s) => <Service key={s.id} s={s} />)}
      </section>

      {extra.length > 0 && (
        <section className="at-in at-more"><h2>Also available</h2><ul>{extra.map((a) => <li key={a.id}><Link href={`/listing/${a.id}`}><b>{a.title}</b><span>{a.description.split("\n")[0]}</span></Link></li>)}</ul></section>
      )}
      {owner && <AddListingCta status={live?.verification} count={ads.length} />}

      <CarePlan services={care.services.map(({ id, name, ad, rhythms }) => ({ id, name, ad, rhythms }))} areas={care.areas} offer={care.offer} name={store.name} chat={chat} live={!!live} whatsapp={wa} />

      <section id="areas" className="at-areas">
        <img src={care.areasPhoto.img} alt={care.areasPhoto.alt} width={care.areasPhoto.w} height={care.areasPhoto.h} style={{ objectPosition: care.areasPhoto.pos }} loading="lazy" />
        <div className="at-in">
          <h2>All over Auckland</h2>
          <p>Tap your suburb to add it to your request.</p>
          <dl>{care.areas.map((a) => <div key={a.name}><dt>{a.name}</dt><dd>{a.suburbs.map((s) => <a key={s} href="#quote" data-suburb={s}>{s}</a>)}</dd></div>)}</dl>
        </div>
      </section>

      <section id="clients" className="at-in at-clients">
        <div className="at-portal">
          <h2>{care.portal.title}</h2>
          <p>{care.portal.text}</p>
          <a href={care.portal.href} className="at-link" target="_blank" rel="noopener noreferrer">{care.portal.cta} <ArrowUpRight size={18} weight="bold" aria-hidden="true" /></a>
        </div>
        <div className="at-faq"><h2>Good to know</h2>{sf.faq?.map((f) => <details key={f.q}><summary>{f.q}<Plus size={20} aria-hidden="true" /></summary><p>{f.a}</p></details>)}</div>
      </section>

      <section id="contact" className="at-end">
        <div>
          <h2>Tell us about the place</h2>
          <div className="at-actions"><a href="#quote" className="at-btn">{sf.cta}</a>{live && <Link href={chat} className="at-link">Chat on Kiosk</Link>}</div>
          <div className="at-links">
            {socials.filter(([k]) => store[k]).map(([k, label]) => <a key={k} href={externalUrl(store[k])!} target="_blank" rel="noopener noreferrer">{label}</a>)}
            {store.website && <a href={externalUrl(store.website)!} target="_blank" rel="noopener noreferrer">Official website</a>}
            {live && <Link href={`${base}/card`}>Business card</Link>}
          </div>
        </div>
        {store.logoUrl && <img src={store.logoUrl} alt={`${store.name} logo`} loading="lazy" />}
      </section>

      {live && <div className="box" id="reviews"><CustomerReviews sellerId={live.userId} basePath={base} searchParams={sp} /></div>}
      {live && !owner && (
        <p className="at-report">
          Store names, logos and business cards are published by the seller. Something wrong or copied from your brand?{" "}
          <Link href={`/report?store=${store.slug}`}>Report this store</Link>
        </p>
      )}
    </div>
  );
}
