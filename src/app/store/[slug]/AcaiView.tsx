// Página de marca de açaí em embalagem (tema "cacho"): o número do rótulo na capa, a linha com pedido por caixa, o caminho do fruto, receitas e a matriz.
import "./acai.css";
import Link from "next/link";
import { ArrowUpRight, Plus } from "@phosphor-icons/react/dist/ssr";
import { fontUrl, type Storefront } from "@/lib/storefronts";
import type { AcaiRange } from "@/lib/acaiRange";
import { externalUrl } from "@/lib/format";
import { CustomerReviews } from "@/components/ReviewList";
import { AddListingCta } from "@/components/AddListingCta";
import { AcaiShop } from "./AcaiShop";
import { AcaiStage } from "./AcaiStage";
import { NavMenu } from "./NavMenu";
import type { Live, ViewAd, ViewStore } from "./StoreView";

type Social = "instagram" | "facebook" | "whatsapp" | "tiktok" | "youtube" | "linkedin";

export function AcaiView({ store, sf, range, ads, heading, chat, base, prices, sp, live, socials }: {
  store: ViewStore; sf: Storefront; range: AcaiRange; ads: ViewAd[]; heading: string; chat: string; base: string; prices?: string;
  sp: Record<string, string | string[] | undefined>; live?: Live; socials: readonly (readonly [Social, string])[];
}) {
  const owner = !!live?.owner;
  // Só aparecem as embalagens que a loja anuncia; o que o dono criar além delas entra em "Also available".
  const byTitle = new Map(ads.map((a) => [a.title, a]));
  const packs = range.packs.filter((p) => byTitle.has(p.ad)).map((p) => ({ ...p, href: live ? `/listing/${byTitle.get(p.ad)!.id}` : undefined }));
  const extra = ads.filter((a) => !range.packs.some((p) => p.ad === a.title));
  const { path, berry, recipes, office } = range;
  const links: [string, string][] = [["#range", "Range"], ...(prices ? [[prices, "Prices"] as [string, string]] : []), ["#path", "Palm to pack"], ["#recipes", "Recipes"], ["#office", "Contact"]];
  const colors = sf.logoColors ? { "--logo": sf.logoColors.main, "--sun": sf.logoColors.sun ?? sf.logoColors.main } : {};

  return (
    <div className="store sf sf-theme-cacho sf-own czl" id="top" style={colors as React.CSSProperties}>
      <link rel="stylesheet" href={fontUrl(sf)} precedence="default" />
      {sf.backdrop && (
        <div className="czl-bg" aria-hidden="true">
          <picture><source media="(max-width: 640px), (orientation: portrait)" srcSet={sf.backdrop.sm} /><img src={sf.backdrop.img} alt="" /></picture>
        </div>
      )}
      {owner && (
        <div className="sf-owner">
          <span>This is your store page.</span>
          {live?.verification === "APPROVED" && <Link href="/sell">+ Add a listing</Link>}
          <Link href="/store/settings">Customise page</Link>
          <Link href="/store/studio">Design Studio</Link>
        </div>
      )}
      <header className="czl-nav">
        <a href="#top" className="czl-brand" aria-label={store.name}>{store.logoUrl ? <img src={store.logoUrl} alt="" width={214} height={116} /> : <b>{store.name}</b>}</a>
        <nav aria-label={`${store.name} menu`}>{links.map(([to, label]) => <Link key={to} href={to}>{label}</Link>)}</nav>
        <a href="#request" className="czl-btn sun">{sf.cta}</a>
        <NavMenu label={`${store.name} menu`} links={links} />
      </header>

      <section className="czl-hero">
        <img className="czl-cover" src={range.cover} alt="" fetchPriority="high" />
        <div className="czl-hero-text">
          <h1>{heading}</h1>
          <p>{sf.sub}</p>
          <div className="czl-actions"><a href="#range" className="czl-btn">See the range</a><a href="#request" className="czl-link">{sf.cta}</a></div>
        </div>
        <AcaiStage stage={range.stage} packs={packs} />
      </section>

      <AcaiShop packs={packs} name={store.name} chat={chat} live={!!live} />
      {extra.length > 0 && (
        <section className="czl-more"><h2>Also available</h2><ul>{extra.map((a) => <li key={a.id}><Link href={live ? `/listing/${a.id}` : "#request"}><b>{a.title}</b><span>{a.description.split("\n")[0]}</span></Link></li>)}</ul></section>
      )}
      {owner && <AddListingCta status={live?.verification} count={ads.length} />}

      <section id="path" className="czl-path">
        <figure><img src={path.photo.img} alt={path.photo.alt} style={{ objectPosition: path.photo.pos }} loading="lazy" /></figure>
        <div>
          <h2>{path.title}</h2>
          <p>{path.text}</p>
          <ol>{path.steps.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
        </div>
      </section>

      <section className="czl-berry">
        <img src={berry.photo.img} alt={berry.photo.alt} style={{ objectPosition: berry.photo.pos }} loading="lazy" />
        <div className="czl-berry-in">
          <svg viewBox="0 0 120 120" role="img" aria-label={`${berry.pulp}% pulp, ${100 - berry.pulp}% stone`}>
            <circle cx="60" cy="60" r="52" pathLength={100} />
            <circle cx="60" cy="60" r="52" pathLength={100} className="pulp" strokeDasharray={`${berry.pulp} 100`} />
            <text x="60" y="66">{berry.pulp}%</text><text x="60" y="83" className="s">pulp</text>
          </svg>
          <div>
            <h2>{berry.title}</h2>
            <p>{berry.text}</p>
            <dl>{berry.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          </div>
        </div>
      </section>

      <section id="recipes" className="czl-recipes">
        <h2>Two recipes to try at home</h2>
        <div>
          {recipes.map((r) => (
            <article key={r.title}>
              <img src={r.photo.img} alt={r.photo.alt} style={{ objectPosition: r.photo.pos }} loading="lazy" />
              <div>
                <h3>{r.title}</h3>
                <p className="czl-size">{r.serves}</p>
                <ul>{r.needs.map((x) => <li key={x}>{x}</li>)}</ul>
                <p>{r.how}</p>
                {packs.some((p) => p.id === r.pack) && <a href="#request" data-pack={r.pack} className="czl-link">Add the pouches to my request</a>}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="office" className="czl-office">
        <div className="czl-place">
          <h2>{office.title}</h2>
          <address><b>{office.name}</b>{office.address.map((l) => <span key={l}>{l}</span>)}<small>{office.note}</small></address>
          <div className="czl-actions"><a className="czl-btn" href={office.map} target="_blank" rel="noopener noreferrer">Directions</a><a className="czl-link" href={`tel:${office.tel}`}>{office.phone}</a></div>
          <div className="czl-links" id="contact">
            {live && <Link href={chat}>Chat on Kiosk</Link>}
            <a href={`mailto:${office.email}`}>{office.email}</a>
            {store.website && <a href={externalUrl(store.website)!} target="_blank" rel="noopener noreferrer">Official website <ArrowUpRight size={16} weight="bold" aria-hidden="true" /></a>}
            {socials.filter(([k]) => store[k]).map(([k, label]) => <a key={k} href={externalUrl(store[k])!} target="_blank" rel="noopener noreferrer">{label} <ArrowUpRight size={16} weight="bold" aria-hidden="true" /></a>)}
            {live && <Link href={`${base}/card`}>Business card</Link>}
          </div>
        </div>
        <div className="czl-faq"><h2>Good to know</h2>{sf.faq?.map((f) => <details key={f.q}><summary>{f.q}<Plus size={20} aria-hidden="true" /></summary><p>{f.a}</p></details>)}</div>
      </section>
      {store.logoUrl && <div className="czl-end"><img src={store.logoUrl} alt={`${store.name} logo`} width={214} height={116} loading="lazy" /></div>}

      {live && <div className="box" id="reviews"><CustomerReviews sellerId={live.userId} basePath={base} searchParams={sp} /></div>}
      {live && !owner && (
        <p className="czl-report">
          Store names, logos and business cards are published by the seller. Something wrong or copied from your brand?{" "}
          <Link href={`/report?store=${store.slug}`}>Report this store</Link>
        </p>
      )}
    </div>
  );
}
