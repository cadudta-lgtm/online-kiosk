// Página de spa e estética (tema "orchid"). A primeira página dá um gostinho: carrossel, conceito, áreas, rituais e produtos.
// Cada área do salão tem a sua página (?page=face), como os produtos (?page=products) e o pedido de visita (?page=book).
// Orquídeas, a flor da vitrine do salão, correm por trás de todas as seções.
import "./spa.css";
import Link from "next/link";
import * as Ph from "@phosphor-icons/react/dist/ssr";
import { fontUrl, type Storefront } from "@/lib/storefronts";
import { spaItems, type Spa, type SpaItem, type SpaMenu } from "@/lib/spas";
import { externalUrl } from "@/lib/format";
import { CustomerReviews } from "@/components/ReviewList";
import { AddListingCta } from "@/components/AddListingCta";
import { SpaCarousel } from "./SpaCarousel";
import { SpaOpen } from "./SpaOpen";
import { SpaBar, SpaPick } from "./SpaPick";
import { SpaPlan } from "./SpaPlan";
import { SpaProducts } from "./SpaProducts";
import { SpaRituals } from "./SpaRituals";
import type { Live, ViewAd, ViewStore } from "./StoreView";

type Social = "instagram" | "facebook" | "whatsapp" | "tiktok" | "youtube" | "linkedin";

const Scene = ({ img, first }: { img: string; first?: boolean }) => <span className="du-bg" aria-hidden="true"><img src={img} alt="" loading={first ? undefined : "lazy"} /></span>;

/** A página de uma área: apresentação, dicas de quando vir e todos os tratamentos com descrição. */
function Area({ m, items, shop, book, prices }: { m: SpaMenu; items: Map<string, SpaItem>; shop: string; book: string; prices: string }) {
  const groups = m.also ? [...m.groups, { name: m.also.title, items: m.also.picks.map((id) => items.get(id)!) }] : m.groups;
  return (
    <>
      <section className="du-s du-pale du-area-top">
        <Scene img={m.bg} first />
        <div className="du-in">
          <div>
            <h1>{m.title}</h1>
            <p>{m.intro}</p>
            <div className="du-actions"><Link href={book} className="du-btn">Plan your visit</Link><Link href={prices} className="du-link">Prices</Link></div>
          </div>
          <img className={m.photo.h > m.photo.w ? "tall" : undefined} src={m.photo.img} alt={m.photo.alt} width={m.photo.w} height={m.photo.h} />
        </div>
      </section>
      <section className="du-s du-soft">
        <Scene img={m.bg} />
        <div className="du-in">
          {m.guide && (
            <div className="du-panel du-guide"><h2>{m.guide.title}</h2><ol>{m.guide.steps.map((s) => <li key={s.when}><b>{s.when}</b><p>{s.text}</p></li>)}</ol></div>
          )}
          {m.note && !m.noteAt && <p className="du-area-note">{m.note}</p>}
          {groups.map((g) => {
            const plain = g.items.every((x) => !x.about) && g.items.length > 3;
            return (
              <div key={g.name} className="du-treat-group">
                <h2>{g.name}</h2>
                {m.noteAt === g.name && <p className="du-lead">{m.note}</p>}
                <ul className={plain ? "du-treats plain" : "du-treats"}>
                  {g.items.map((x) => <li key={x.id}><div><h3>{x.name}</h3>{(x.about ?? x.text) && <p>{x.about ?? x.text}</p>}</div><SpaPick item={x} shop={shop} /></li>)}
                </ul>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}

export function SpaView({ store, sf, spa, extra, chat, base, prices, sp, live, socials }: {
  store: ViewStore; sf: Storefront; spa: Spa; extra: ViewAd[]; chat: string; base: string; prices: string;
  sp: Record<string, string | string[] | undefined>; live?: Live; socials: readonly (readonly [Social, string])[];
}) {
  const owner = !!live?.owner, shop = store.slug, to = (page: string) => `${base}?page=${page}`;
  const area = spa.menus.find((m) => m.id === sp.page);
  const page = area?.id ?? (sp.page === "products" || sp.page === "book" ? sp.page : "home");
  const items = new Map(spaItems(spa).map((x) => [x.id, x])), products = new Map(spa.shop.items.map((x) => [x.id, x]));
  const { needs, open, closed, book } = spa;
  const colors = sf.logoColors ? { "--logo": sf.logoColors.main } : {};
  const here = (id: string) => (page === id ? ("page" as const) : undefined);
  const areas = spa.menus.map((m) => <Link key={m.id} href={to(m.id)} aria-current={here(m.id)}>{m.label}</Link>);

  return (
    <div className="store sf sf-theme-orchid sf-own du" id="top" style={colors as React.CSSProperties}>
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
        <Link href={base || "/"} className="du-brand" aria-label={`${store.name}, home`}>{store.logoUrl ? <img src={store.logoUrl} alt={store.name} /> : <b>{store.name}</b>}</Link>
        <nav aria-label={`${store.name} menu`}>
          <div className="du-nav-all">{areas}</div>
          <details key={page}><summary>Services<Ph.CaretDown size={16} aria-hidden="true" /></summary><div>{areas}</div></details>
          <Link href={to("products")} aria-current={here("products")}>Products</Link>
          <Link href={prices}>Prices</Link>
          <Link href={to("book")} className="du-btn" aria-current={here("book")}>Book</Link>
        </nav>
      </header>

      {area && <Area m={area} items={items} shop={shop} book={to("book")} prices={prices} />}

      {page === "products" && (
        <section className="du-s du-pale du-first">
          <Scene img={spa.scenes.products} first />
          <div className="du-in">
            <h1>{spa.shop.title}</h1>
            <p className="du-lead">{spa.shop.text} Choose what your skin asks for, then tap a product to see sizes and prices.</p>
            <SpaProducts items={spa.shop.items} shop={shop} filter />
          </div>
        </section>
      )}

      {page === "book" && (
        <section className="du-s du-pale du-first">
          <Scene img={spa.scenes.book} first />
          <div className="du-in">
            <h1>Plan your visit</h1>
            <SpaPlan spa={{ menus: spa.menus.map(({ id, label, note, groups }) => ({ id, label, note, groups })), products: spa.shop.items, needs, open, closed, book }} name={store.name} shop={shop} chat={chat} live={!!live} />
            <div className="du-panel du-know">
              <h2>Good to know</h2>
              <ul className="du-rules">{spa.rules.map((r) => <li key={r.title}><b>{r.title}</b> {r.text}</li>)}</ul>
              <div>{sf.faq?.map((f) => <details key={f.q}><summary>{f.q}<Ph.Plus size={18} aria-hidden="true" /></summary><p>{f.a}</p></details>)}</div>
            </div>
          </div>
        </section>
      )}

      {page === "home" && (
        <>
          <SpaCarousel slides={spa.slides} base={base}><SpaOpen open={open} closed={closed} /></SpaCarousel>

          <section className="du-s du-pale" id="concept">
            <Scene img={spa.scenes.concept} />
            <div className="du-in du-concept">
              <div>
                <h2>{spa.concept.title}</h2>
                <p className="du-lead">{spa.concept.text}</p>
                <ol>{spa.concept.steps.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
              </div>
              <img src={spa.concept.photo.img} alt={spa.concept.photo.alt} width={spa.concept.photo.w} height={spa.concept.photo.h} loading="lazy" />
            </div>
          </section>

          <section className="du-s du-soft" id="services">
            <Scene img={spa.scenes.areas} />
            <div className="du-in">
              <h2>A taste of the salon</h2>
              <ul className="du-areas">
                {spa.menus.map((m) => (
                  <li key={m.id}><Link href={to(m.id)}><img src={m.photo.img} alt="" width={m.photo.w} height={m.photo.h} loading="lazy" /><span><b>{m.title}</b><small>{m.taste}</small></span><Ph.ArrowRight size={20} aria-hidden="true" /></Link></li>
                ))}
              </ul>
            </div>
          </section>

          <section id="rituals" className="du-s du-dark">
            <Scene img={spa.scenes.rituals} />
            <div className="du-in">
              <h2>{spa.rituals.title}</h2>
              <p className="du-lead">{spa.rituals.text}</p>
              <SpaRituals items={spa.rituals.items.map((r) => ({ ...r, item: items.get(r.item)! }))} shop={shop} />
            </div>
          </section>

          <section id="products" className="du-s du-pale">
            <Scene img={spa.scenes.products} />
            <div className="du-in">
              <div className="du-head"><div><h2>{spa.shop.title}</h2><p className="du-lead">{spa.shop.text}</p></div><Link href={to("products")} className="du-btn">See all {spa.shop.items.length} products</Link></div>
              <SpaProducts items={spa.shop.best.map((id) => products.get(id)!)} shop={shop} />
            </div>
          </section>

          <section id="about" className="du-s du-soft">
            <Scene img={spa.scenes.people} />
            <div className="du-in du-people">
              {spa.people.photo && <img src={spa.people.photo.img} alt={spa.people.photo.alt} width={spa.people.photo.w} height={spa.people.photo.h} loading="lazy" />}
              <div className="du-panel">
                <h2>{spa.people.title}</h2>
                {spa.people.text.map((t) => <p key={t}>{t}</p>)}
                <ol className="du-route">{spa.people.route.map((r) => <li key={r.place}><b>{r.place}</b><span>{r.text}</span></li>)}</ol>
              </div>
            </div>
          </section>
        </>
      )}

      {extra.length > 0 && live && page === "home" && (
        <section className="du-s du-pale"><Scene img={spa.scenes.concept} /><div className="du-in"><h2>More from the salon</h2><ul className="du-treats">{extra.map((a) => <li key={a.id}><div><h3><Link href={`/listing/${a.id}`}>{a.title}</Link></h3><p>{a.description.split("\n")[0]}</p></div></li>)}</ul></div></section>
      )}

      <section id="visit" className="du-s du-dark">
        <Scene img={spa.scenes.visit} />
        <div className="du-in du-visit" id="contact">
          <div>
            <h2>Find us</h2>
            <address>{spa.address}</address>
            <SpaOpen open={open} closed={closed} />
            <div className="du-actions">
              <a href={spa.map} target="_blank" rel="noopener noreferrer" className="du-btn light">Directions</a>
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
          <dl>{spa.hours.map((h) => <div key={h.days}><dt>{h.days}</dt><dd>{h.times}</dd></div>)}</dl>
          <p className="du-credit">{spa.credit}</p>
        </div>
      </section>

      {page !== "book" && <SpaBar shop={shop} href={to("book")} />}
      {owner && <AddListingCta status={live?.verification} count={extra.length} />}
      {live && page === "home" && <div className="box" id="reviews"><CustomerReviews sellerId={live.userId} basePath={base} searchParams={sp} /></div>}
      {live && !owner && (
        <p className="du-report">
          Store names, logos and business cards are published by the seller. Something wrong or copied from your brand?{" "}
          <Link href={`/report?store=${store.slug}`}>Report this store</Link>
        </p>
      )}
    </div>
  );
}
