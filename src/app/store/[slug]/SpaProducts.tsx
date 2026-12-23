"use client";
// Produtos do salão: filtro pelo que a pele pede. O preço aparece ao abrir o produto (na vitrine, nenhum preço).
import { useRef, useState } from "react";
import { dollars, optionName, type SpaProduct } from "@/lib/spas";
import { SpaPick } from "./SpaPick";
import { useVisit } from "./spaVisit";

export function SpaProducts({ items, shop, filter }: { items: SpaProduct[]; shop: string; filter?: boolean }) {
  const [tag, setTag] = useState("");
  const [open, setOpen] = useState<SpaProduct | null>(null);
  const box = useRef<HTMLDialogElement>(null);
  const { has } = useVisit(shop);
  const tags = [...new Set(items.flatMap((x) => x.good))];
  const list = tag ? items.filter((x) => x.good.includes(tag)) : items;
  return (
    <>
      {filter && (
        <div className="du-filter" role="group" aria-label="What are you looking for?">
          {["", ...tags].map((t) => <button key={t} type="button" aria-pressed={t === tag} onClick={() => setTag(t)}>{t || "All products"}</button>)}
        </div>
      )}
      <ul className={filter ? "du-prods" : "du-prods row"}>
        {list.map((x) => (
          <li key={x.id}>
            <button type="button" onClick={() => { setOpen(x); box.current?.showModal(); }}>
              <span className="du-prod-img"><img src={x.img} alt="" loading="lazy" /></span>
              <b>{x.name}</b>
              <small>{x.brand === x.name ? x.good[0] : `${x.brand}, for ${x.good[0].toLowerCase()}`}</small>
              {has(x.id) && <em>In your visit</em>}
            </button>
          </li>
        ))}
      </ul>
      <dialog ref={box} className="du-dialog" aria-labelledby="du-prod-name" onClick={(e) => { if (e.target === box.current) box.current.close(); }}>
        {open && (
          <div>
            <button type="button" className="du-close" aria-label="Close" onClick={() => box.current?.close()} />
            <span className="du-prod-img"><img src={open.img} alt={`${open.brand} ${open.name}`} /></span>
            <div>
              <h3 id="du-prod-name">{open.name}</h3>
              <p>{open.about}</p>
              <dl>{open.options.map((o, i) => <div key={i}><dt>{optionName(o)}</dt><dd>{dollars(o.price)}</dd></div>)}</dl>
              <p className="du-rit-add">Pick it up on your visit</p>
              <SpaPick item={open} shop={shop} />
              <p className="du-note">The salon confirms if it&rsquo;s in stock.</p>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
