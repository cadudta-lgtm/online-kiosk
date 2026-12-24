// Página de limpeza de barcos (tema "marina"): a foto do convés é o menu. O cliente toca no que precisa de limpeza, escolhe a marina na carta e pede o orçamento.
import "./boat.css";
import Link from "next/link";
import { fontUrl, type Storefront } from "@/lib/storefronts";
import type { BoatCare } from "@/lib/boats";
import { externalUrl } from "@/lib/format";
import { CustomerReviews } from "@/components/ReviewList";
import { AddListingCta } from "@/components/AddListingCta";
import { BoatDesk } from "./BoatDesk";
import type { Live, ViewAd, ViewStore } from "./StoreView";

type Social = "instagram" | "facebook" | "whatsapp" | "tiktok" | "youtube" | "linkedin";

export function BoatView({ store, sf, care, extra, heading, chat, base, sp, live, socials }: {
  store: ViewStore; sf: Storefront; care: BoatCare; extra: ViewAd[]; heading: string; chat: string; base: string;
  sp: Record<string, string | string[] | undefined>; live?: Live; socials: readonly (readonly [Social, string])[];
}) {
  const owner = !!live?.owner;
  const { services, outside, inside, work, marinas, homes, boatTypes, phone, tel, people } = care;
  const colors = sf.logoColors ? { "--logo": sf.logoColors.main, "--logo2": sf.logoColors.second ?? sf.logoColors.main } : {};

  return (
    <div className="store sf sf-theme-marina sf-own mr" id="top" style={colors as React.CSSProperties}>
      <link rel="stylesheet" href={fontUrl(sf)} precedence="default" />
      {owner && (
        <div className="sf-owner">
          <span>This is your store page.</span>
          {live?.verification === "APPROVED" && <Link href="/sell">+ Add a listing</Link>}
          <Link href="/store/settings">Customise page</Link>
          <Link href="/store/studio">Design Studio</Link>
        </div>
      )}
      <picture className="mr-sea" aria-hidden="true"><source media="(max-width: 700px)" srcSet={care.sea.sm} /><img src={care.sea.img} alt="" /></picture>
      <header className="mr-nav">
        <Link href={base || "#top"} className="mr-brand" aria-label={store.name}>{store.logoUrl && <img src={store.logoUrl} alt="" />}<b>{store.name}</b></Link>
        <nav aria-label={`${store.name} menu`}>
          <a href="#services">Services</a>
          <a href="#marinas">Marinas</a>
          <a href="#homes">Homes</a>
          <a href="#about">Micheli</a>
          <a href="#contact">Contact</a>
        </nav>
        <a href="#quote" className="mr-btn">{sf.cta}</a>
      </header>

      <BoatDesk care={{ services, outside, inside, work, marinas, homes, boatTypes, phone, tel }} name={store.name} chat={chat} live={!!live}>
        <h1>{heading}</h1>
        <p>{sf.sub}</p>
      </BoatDesk>

      <section id="about" className="mr-panel mr-people">
        {people.photo && <img src={people.photo.img} alt={people.photo.alt} width={people.photo.w} height={people.photo.h} loading="lazy" />}
        <div>
          <h2>{people.title}</h2>
          {people.text.map((t) => <p key={t}>{t}</p>)}
        </div>
        {people.words.map((w) => <figure key={w.name}><blockquote>{w.quote}</blockquote><figcaption><b>{w.name}</b>, {w.who}</figcaption></figure>)}
      </section>

      {(extra.length > 0 || owner) && live && (
        <section className="mr-panel mr-extra">
          {extra.length > 0 && <><h2>More from the team</h2><ul>{extra.map((a) => <li key={a.id}><Link href={`/listing/${a.id}`}><b>{a.title}</b><small>{a.description.split("\n")[0]}</small></Link></li>)}</ul></>}
          {owner && <AddListingCta status={live.verification} count={extra.length} />}
        </section>
      )}

      <section id="contact" className="mr-foot">
        <div className="mr-in mr-contact">
          <div>
            <h2>Call or message</h2>
            <a href={`tel:${tel}`} className="mr-tel">{phone}</a>
            <p>{care.area}</p>
            {live && <p><Link href={chat} className="mr-btn">Chat on Kiosk</Link></p>}
          </div>
          <dl>{care.hours.map((h) => <div key={h.days}><dt>{h.days}</dt><dd>{h.times}</dd></div>)}</dl>
          <div className="mr-links">
            {store.website && <a href={externalUrl(store.website)!} target="_blank" rel="noopener noreferrer">Official website</a>}
            {socials.filter(([k]) => store[k]).map(([k, label]) => <a key={k} href={externalUrl(store[k])!} target="_blank" rel="noopener noreferrer">{label}</a>)}
            {live && <Link href={`${base}/card`}>Business card</Link>}
          </div>
          <small>{care.credit}</small>
        </div>
      </section>

      {live && <div className="box" id="reviews"><CustomerReviews sellerId={live.userId} basePath={base} searchParams={sp} /></div>}
      {live && !owner && (
        <p className="mr-report">
          Store names, logos and business cards are published by the seller. Something wrong or copied from your brand?{" "}
          <Link href={`/report?store=${store.slug}`}>Report this store</Link>
        </p>
      )}
    </div>
  );
}
