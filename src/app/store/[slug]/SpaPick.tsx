"use client";
// Botões que põem um tratamento ou produto na visita, e a barra que acompanha a escolha.
import Link from "next/link";
import { optionName, type SpaItem } from "@/lib/spas";
import { useVisit } from "./spaVisit";

/** Uma opção por botão (60 min, 90 min). Sem opção com nome, um só botão "Add". */
export function SpaPick({ item, shop }: { item: SpaItem; shop: string }) {
  const { has, toggle } = useVisit(shop);
  return (
    <div className="du-opts">
      {item.options.map((o, i) => {
        const on = has(item.id, i), name = optionName(o);
        return <button key={i} type="button" aria-pressed={on} aria-label={`${on ? "Remove" : "Add"} ${item.name}${name ? `, ${name}` : ""}`} onClick={() => toggle(item.id, i)}><i aria-hidden="true" />{name || (on ? "Added" : "Add")}</button>;
      })}
    </div>
  );
}

export function SpaBar({ shop, href }: { shop: string; href: string }) {
  const n = useVisit(shop).picks.length;
  return n > 0 ? <Link className="du-bar" href={href}><span><b>{n}</b> in your visit</span><strong>Pick a day</strong></Link> : null;
}
