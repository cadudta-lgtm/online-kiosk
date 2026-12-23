"use client";
// O que passa nos espetos, com o cardápio vegetariano no mesmo lugar e com o mesmo peso.
import { useState } from "react";
import { Pic } from "./Pic";
import type { Dish, Rodizio } from "@/lib/rodizio";

const Names = ({ list }: { list: Dish[] }) => <ul className="mu-names">{list.map((x) => <li key={x.en}><b>{x.en}</b> <i lang="pt-BR">{x.pt}</i></li>)}</ul>;

export function SkewerMenu({ menus, sides }: Pick<Rodizio, "menus" | "sides">) {
  const [id, setId] = useState(menus[0].id);
  const m = menus.find((x) => x.id === id)!;
  return (
    <>
      <div className="mu-seg" role="group" aria-label="Choose the menu">
        {menus.map((x) => <button key={x.id} type="button" aria-pressed={x.id === id} onClick={() => setId(x.id)}>{x.name}</button>)}
      </div>
      <div className="mu-carte" aria-live="polite">
        <div className="mu-pics">
          {menus.map((x) => <Pic key={x.id} shot={x.photo} className={x.id === id ? "on" : undefined} hidden={x.id !== id} />)}
        </div>
        <div><h3>On the skewers</h3><Names key={m.id} list={m.list} /></div>
        <div><h3>On the table</h3><Names list={sides.list} /></div>
        <Pic shot={sides.photo} className="mu-sides" />
      </div>
    </>
  );
}
