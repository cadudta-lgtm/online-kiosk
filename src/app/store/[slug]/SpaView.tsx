// Página de spa e estética (tema "dunes"): as dunas e lagoas dos Lençóis Maranhenses correm por trás da página inteira, uma paisagem por seção, com a borda em curva de duna.
import "./spa.css";
import Link from "next/link";
import * as Ph from "@phosphor-icons/react/dist/ssr";
import { fontUrl, type Storefront } from "@/lib/storefronts";
import { spaItems, type Spa } from "@/lib/spas";
import { externalUrl } from "@/lib/format";
import { CustomerReviews } from "@/components/ReviewList";
import { AddListingCta } from "@/components/AddListingCta";
import { SpaOpen } from "./SpaOpen";
import { SpaPlan } from "./SpaPlan";
import { SpaRituals } from "./SpaRituals";
import type { Live, ViewAd, ViewStore } from "./StoreView";

type Social = "instagram" | "facebook" | "whatsapp" | "tiktok" | "youtube" | "linkedin";

const Scene = ({ s, first }: { s: { img: string; sm?: string }; first?: boolean }) => (
  <span className="du-bg" aria-hidden="true"><picture>{s.sm && <source media="(max-width: 700px)" srcSet={s.sm} />}<img src={s.img} alt="" loading={first ? undefined : "lazy"} /></picture></span>
);

export function SpaView({ store, sf, spa, extra, heading, chat, base, prices, sp, live, socials }: {
  store: ViewStore; sf: Storefront; spa: Spa; extra: ViewAd[]; heading: string; chat: string; base: string; prices: string;
  sp: Record<string, string | string[] | undefined>; live?: Live; socials: readonly (readonly [Social, string])[];
}) {
  const owner = !!live?.owner;
  const items = new Map(spaItems(spa).map((x) => [x.id, x]));
  const { menus, needs, open, closed, book } = spa;
  const colors = sf.logoColors ? { "--logo": sf.logoColors.main, "--logo2": sf.logoColors.second ?? sf.logoColors.main } : {};

  return (
    <div className="store sf sf-theme-dunes sf-own du" id="top" style={colors as React.CSSProperties}>
      <link rel="stylesheet" href={fontUrl(sf)} precedence="default" />
      {owner && (
        <div className="sf-owner">
          <span>This is your store page.</span>
          {live?.verification === "APPROVED" && <Link href="/sell">+ Add a listing</Link>}
          <Link href="/store/settings">Customise page</Link>
          <Link href="/store/studio">Design Studio</Link>
        </div>
      )}
      <header className="du-nav">
        <Link href={base || "#top"} className="du-brand" aria-label={store.name}>{store.logoUrl ? <img src={store.logoUrl} alt={store.name} /> : <b>{store.name}</b>}</Link>
        <nav aria-label={`${store.name} menu`}>
          <a href="#rituals">Rituals</a>
          <Link href={prices}>Prices</Link>
          <a href="#about">Nilza</a>
          <a href="#visit">Find us</a>
        </nav>
        <a href="#book" className="du-btn">Book</a>
      </header>

      <section className="du-s du-hero">
        <Scene s={spa.scenes.hero} first />
        <div className="du-in">
          <div>
            <h1>{heading}</h1>
            <p>{sf.sub}</p>
            <div className="du-actions"><a href="#book" className="du-btn">{sf.cta}</a><a href="#rituals" className="du-link">See the rituals</a></div>
            <SpaOpen open={open} closed={closed} />
          </div>
          <img src={spa.hero.img} alt={spa.hero.alt} width={spa.hero.w} height={spa.hero.h} />
        </div>
      </section>

      <section id="rituals" className="du-s du-dark">
        <Scene s={spa.scenes.rituals} />
        <div className="du-in">
          <h2>{spa.rituals.title}</h2>
          <p className="du-lead">{spa.rituals.text}</p>
          <SpaRituals items={spa.rituals.items.map((r) => ({ ...r, item: items.get(r.item)! }))} />
        </div>
      </section>

      <section id="book" className="du-s du-sand">
        <Scene s={spa.scenes.plan} />
        <div className="du-in">
          <h2>Plan your visit</h2>
          <SpaPlan spa={{ menus, needs, open, closed, book }} name={store.name} chat={chat} live={!!live} />
          {extra.length > 0 && live && (
            <div className="du-extra"><h3>More from the salon</h3><ul>{extra.map((a) => <li key={a.id}><Link href={`/listing/${a.id}`}><b>{a.title}</b><small>{a.description.split("\n")[0]}</small></Link></li>)}</ul></div>
          )}
          {owner && <AddListingCta status={live?.verification} count={extra.length} />}
        </div>
      </section>

      <section id="moments" className="du-s du-pale">
        <Scene s={spa.scenes.moments} />
        <div className="du-in">
          <h2>{spa.moments.title}</h2>
          <p className="du-lead">{spa.moments.text}</p>
          <ul className="du-moments">
            {spa.moments.items.map((m) => (
              <li key={m.title}>
                <img src={m.photo.img} alt={m.photo.alt} width={m.photo.w} height={m.photo.h} loading="lazy" />
                <h3>{m.title}</h3>
                <p>{m.text}</p>
                {m.packs.map((id) => items.get(id)).map((x) => x && <a key={x.id} href="#book" data-pick={x.id}><span><b>{x.name}</b><small>{x.text}</small></span><Ph.Plus size={20} aria-hidden="true" /></a>)}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="about" className="du-s du-sand">
        <Scene s={spa.scenes.people} />
        <div className="du-in du-people">
          {spa.people.photo && <img src={spa.people.photo.img} alt={spa.people.photo.alt} width={spa.people.photo.w} height={spa.people.photo.h} loading="lazy" />}
          <div className="du-panel">
            <h2>{spa.people.title}</h2>
            {spa.people.text.map((t) => <p key={t}>{t}</p>)}
            <ol className="du-route">{spa.people.route.map((r) => <li key={r.place}><b>{r.place}</b><span>{r.text}</span></li>)}</ol>
          </div>
        </div>
      </section>

      <section id="visit" className="du-s du-dark">
        <Scene s={spa.scenes.visit} />
        <div className="du-in du-visit">
          <div className="du-panel" id="contact">
            <h2>Find us</h2>
            <address>{spa.address}</address>
            <SpaOpen open={open} closed={closed} />
            <dl>{spa.hours.map((h) => <div key={h.days}><dt>{h.days}</dt><dd>{h.times}</dd></div>)}</dl>
            <div className="du-actions">
              <a href={spa.map} target="_blank" rel="noopener noreferrer" className="du-btn">Directions</a>
              <a href={`tel:${spa.tel}`} className="du-link">{spa.phone}</a>
              {live && <Link href={chat} className="du-link">Chat on Kiosk</Link>}
            </div>
            <div className="du-links">
              <a href={`mailto:${spa.email}`}>Email</a>
              {socials.filter(([k]) => store[k]).map(([k, label]) => <a key={k} href={externalUrl(store[k])!} target="_blank" rel="noopener noreferrer">{label}</a>)}
              {store.website && <a href={externalUrl(store.website)!} target="_blank" rel="noopener noreferrer">Official website</a>}
              {live && <Link href={`${base}/card`}>Business card</Link>}
            </div>
          </div>
          <div className="du-panel">
            <h2>Good to know</h2>
            <ul className="du-rules">{spa.rules.map((r) => <li key={r.title}><b>{r.title}</b> {r.text}</li>)}</ul>
            {sf.faq?.map((f) => <details key={f.q}><summary>{f.q}<Ph.Plus size={18} aria-hidden="true" /></summary><p>{f.a}</p></details>)}
          </div>
          <p className="du-credit">{spa.credit}</p>
        </div>
      </section>

      {live && <div className="box" id="reviews"><CustomerReviews sellerId={live.userId} basePath={base} searchParams={sp} /></div>}
      {live && !owner && (
        <p className="du-report">
          Store names, logos and business cards are published by the seller. Something wrong or copied from your brand?{" "}
          <Link href={`/report?store=${store.slug}`}>Report this store</Link>
        </p>
      )}
    </div>
  );
}
