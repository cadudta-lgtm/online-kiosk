"use client";
// Página de preços, separada da primeira página da loja. No computador as áreas ficam em colunas; no celular cada área abre com um toque.
import { useState } from "react";
import { Plus } from "@phosphor-icons/react/dist/ssr";
import { TAN, type Salon } from "@/lib/salons";

type Line = { name: string; price: string; text?: string };
const money = (n: number) => `$${n.toLocaleString("en-NZ")}`;

export function PriceList({ menus, packs, studios, tanStudio, start, book, extra }: { menus: Salon["menus"]; packs: Salon["tan"]["packs"]; studios: Salon["studios"]; tanStudio: string; start?: string; book: string; extra: { id: string; title: string; text: string; price: string; href?: string }[] }) {
  const [tab, setTab] = useState(start === TAN || menus.some((m) => m.id === start) ? start! : menus[0].id);
  const at = (id: string) => studios.find((s) => s.id === id)!.name;
  const tanTitle = `Full body tan at ${at(tanStudio)}`;
  const [open, setOpen] = useState([...menus.map((m) => `${m.id} Sets`), `${TAN} ${tanTitle}`]); // no celular, a primeira área já vem aberta
  const menu = menus.find((m) => m.id === tab);

  const price = new Map(menus.flatMap((m) => m.groups.flatMap((g) => g.items.map((x) => [x.id, x.price] as const))));
  const block = (name: string, lines: Line[], save = false) => {
    const key = `${tab} ${name}`, on = open.includes(key);
    return (
      <div key={key} className={`vl-pg${on ? " open" : ""}${save ? " vl-sets" : ""}`}>
        <h2>{name}</h2>
        <button type="button" aria-expanded={on} onClick={() => setOpen((o) => (on ? o.filter((k) => k !== key) : [...o, key]))}>{name}<Plus size={20} aria-hidden="true" /></button>
        <ul>{lines.map((l) => <li key={l.name}><span>{l.name}</span><b>{l.price}</b>{l.text && <small>{l.text}</small>}</li>)}</ul>
      </div>
    );
  };

  return (
    <section id="prices" className="vl-prices" aria-labelledby="vl-prices-h">
      <div className="vl-prices-top">
        <h1 id="vl-prices-h">Prices</h1>
        <div className="vl-tabs" role="group" aria-label="Price list">
          {menus.map((m) => <button key={m.id} type="button" aria-pressed={tab === m.id} onClick={() => setTab(m.id)}>{m.label}</button>)}
          <button type="button" aria-pressed={tab === TAN} onClick={() => setTab(TAN)}>Spray tan</button>
        </div>
      </div>
      <div className="vl-sheet">
      <div className="vl-cols">
        {menu && block("Sets", menu.sets.map((s) => {
          const apart = s.parts.reduce((n, alt) => n + price.get(alt[0])!, 0);
          return { name: s.name, price: money(s.price), text: apart > s.price ? `Save ${money(apart - s.price)}` : undefined };
        }), true)}
        {menu?.groups.map((g) => block(g.name, g.items.map((x) => ({
          name: x.name, price: money(x.price),
          text: x.only ? `Only at ${at(x.only)}` : x.priceAt ? Object.entries(x.priceAt).map(([id, n]) => `${money(n)} at ${at(id)}`).join(", ") : undefined,
        }))))}
        {!menu && block(tanTitle, packs.map((p) => ({ name: p.count === 1 ? "One tan" : `${p.count} tans`, price: money(p.price), text: p.count > 1 ? `${money(p.price / p.count)} each` : undefined })))}
      </div>
      </div>
      {extra.length > 0 && (
        <div className="vl-extra vl-sheet">
          <h2>More from the studio</h2>
          <ul>{extra.map((x) => { const l = <><span><b>{x.title}</b><small>{x.text}</small></span><strong>{x.price}</strong></>; return <li key={x.id}>{x.href ? <a href={x.href}>{l}</a> : <div>{l}</div>}</li>; })}</ul>
        </div>
      )}
      <div className="vl-actions">
        <a href={`${book}?tab=${tab}#book`} className="vl-btn">Plan your visit</a>
        {menu?.note && <p className="vl-small">{menu.note}</p>}
      </div>
    </section>
  );
}
