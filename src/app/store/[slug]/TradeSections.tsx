import Link from "next/link";
import * as Ph from "@phosphor-icons/react/dist/ssr";
import type { Storefront } from "@/lib/storefronts";
import type { ViewAd } from "./StoreView";

// Seções para importadoras que vendem a cafés e lojas: modelos lado a lado, ideias de cardápio e onde provar.

export function Compare({ c, ads, href, fallback }: { c: NonNullable<Storefront["compare"]>; ads: ViewAd[]; href: (id: string) => string; fallback: string }) {
  return (
    <section className="tr-compare" aria-labelledby="tr-compare">
      <div className="tr-head"><h2 id="tr-compare">{c.title}</h2><p>{c.text}</p></div>
      <ul>
        {c.items.map((m) => {
          const ad = ads.find((a) => a.title.toLowerCase().includes(m.q));
          return (
            <li key={m.name}>
              <Link href={ad ? href(ad.id) : fallback}>
                <img src={m.img} alt={`${m.name} soft-serve machine`} loading="lazy" />
                <h3>{m.name}</h3>
                <p className="tr-big"><b>{m.big}</b> {m.unit}</p>
                <p className="tr-tags">{m.tags.map((t) => <span key={t}>{t}</span>)}</p>
                <dl>{m.specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
                <em>See details <Ph.ArrowRight size={14} weight="bold" /></em>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Recipes({ r }: { r: NonNullable<Storefront["recipes"]> }) {
  return (
    <section className="tr-recipes" aria-labelledby="tr-recipes">
      <img src={r.img} alt="Açaí bowl with banana, berries and granola" loading="lazy" />
      <div>
        <h2 id="tr-recipes">{r.title}</h2>
        <p>{r.text}</p>
        <ul>{r.items.map((i) => <li key={i.name}><b>{i.name}</b><span>{i.with}</span></li>)}</ul>
      </div>
    </section>
  );
}

export function Stockists({ s }: { s: NonNullable<Storefront["stockists"]> }) {
  return (
    <section className="tr-places" aria-labelledby="tr-places">
      <div className="tr-head"><h2 id="tr-places">{s.title}</h2><p>{s.text}</p></div>
      {s.groups.map((g) => (
        <div key={g.area} className="tr-area">
          <h3>{g.area}</h3>
          <ul>
            {g.places.map((p) => (
              <li key={p.name}>
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.name}, ${p.address}, New Zealand`)}`} target="_blank" rel="noopener noreferrer">
                  <Ph.MapPin size={20} weight="duotone" /><span><b>{p.name}</b>{p.address}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
