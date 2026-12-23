"use client";
// Monte o seu açaí: tamanho, molhos e coberturas viram uma comanda para mostrar na janela do trailer ou mandar no chat.
// Regra do Carlos: nenhum preço na primeira página. O total só aparece dentro da comanda, depois que a pessoa monta o pedido.
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Plus, Receipt, Trash, X } from "@phosphor-icons/react";
import type { Trailer } from "@/lib/trailer";
import { formatPrice } from "@/lib/format";
import { TrailerCut } from "./TrailerCut";

type Line = { id: number; name: string; extras: string[]; cents: number | null }; // cents null: preço a confirmar na janela
type Prices = Record<string, number>; // título do anúncio -> centavos

export function TrailerOrder({ menu, prices, name, chat, live }: {
  menu: Pick<Trailer, "sizes" | "comesWith" | "plainAd" | "extras" | "smoothies" | "smoothieNote" | "mix" | "smoothieShot">; prices: Prices; name: string; chat: string; live: boolean;
}) {
  const [size, setSize] = useState(menu.sizes[2]?.ad ?? menu.sizes[0].ad); // começa no tamanho médio
  const [picked, setPicked] = useState<string[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [said, setSaid] = useState("");
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const next = useRef(1);
  const slip = useRef<HTMLDialogElement>(null);
  const all = menu.extras.flatMap((g) => g.list);
  const bowl = menu.sizes.find((s) => s.ad === size) ?? menu.sizes[0];
  useEffect(() => { const on = (e: Event) => setSize((e as CustomEvent<string>).detail); addEventListener("tk-size", on); return () => removeEventListener("tk-size", on); }, []); // tamanho escolhido na capa
  const priceOf = (ad: string) => (prices[ad] > 0 ? prices[ad] : null);

  const add = (line: Omit<Line, "id">) => { setLines((v) => [...v, { ...line, id: next.current++ }]); setSaid(`${line.name} added to your order`); };
  const addBowl = () => {
    const base = priceOf(bowl.ad);
    const list = all.filter((x) => picked.includes(x.name));
    add({ name: bowl.name, extras: list.map((x) => x.name), cents: base === null ? null : base + list.reduce((n, x) => n + x.cents, 0) });
    setPicked([]);
  };
  const known = lines.reduce((n, l) => n + (l.cents ?? 0), 0);
  const open = lines.some((l) => l.cents === null);
  const text = [`Hi ${name}! I'd like to order:`, ...lines.map((l) => `- ${l.name}${l.extras.length ? ` with ${l.extras.join(", ")}` : ""}`)].join("\n");
  useEffect(() => setCopied(""), [text]);
  useEffect(() => { if (!said) return; const t = setTimeout(() => setSaid(""), 2600); return () => clearTimeout(t); }, [said, lines]);
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied("yes"); if (live) location.href = chat; } catch { setCopied("no"); } };

  return (
    <>
      <section id="menu" className="tk-build">
        <div className="tk-head"><h2>Build your bowl</h2><p>{bowl.ad === menu.plainAd ? "Açaí swirled into a waffle cone. Add a sauce or a topping if you like." : menu.comesWith}</p></div>
        <div className="tk-glass">
          <div className="tk-now">
            <div className="tk-big" key={bowl.ad}><TrailerCut cut={bowl.cut} id="now" alt={bowl.name} /></div>
            <div className="tk-sizes" role="group" aria-label="Size">
              {menu.sizes.map((s, i) => <button key={s.ad} type="button" aria-pressed={s.ad === bowl.ad} onClick={() => setSize(s.ad)}><TrailerCut cut={s.cut} id={`size${i}`} /><b>{s.name}</b><span>{s.size}</span></button>)}
            </div>
          </div>
          <div className="tk-extras">
            {menu.extras.map((g) => (
              <div key={g.title} role="group" aria-label={g.title}>
                <h3>{g.title}</h3>
                <ul>{g.list.map((x) => { const on = picked.includes(x.name); return (
                  <li key={x.name}><button type="button" aria-pressed={on} onClick={() => setPicked(on ? picked.filter((n) => n !== x.name) : [...picked, x.name])}>
                    <span className="tk-dot" style={x.dip ? { background: `radial-gradient(circle at 38% 32%, #e0a766, ${x.dip} 55%)` } : undefined}>{x.img && <img src={x.img} alt="" loading="lazy" />}{on && <Check size={22} weight="bold" />}</span>{x.name}
                  </button></li>); })}</ul>
              </div>
            ))}
          </div>
          <div className="tk-addbar">
            <p><b>{bowl.name}</b>{picked.length > 0 && <span> with {all.filter((x) => picked.includes(x.name)).map((x) => x.name).join(", ")}</span>}</p>
            <button type="button" className="tk-btn" onClick={addBowl}>Add to my order</button>
          </div>
        </div>
      </section>

      <section id="smoothies" className="tk-smooth">
        <img src={menu.smoothieShot.img} alt={menu.smoothieShot.alt} style={{ objectPosition: menu.smoothieShot.pos }} loading="lazy" />
        <div>
          <h2>Or drink it</h2>
          <ul>{menu.smoothies.map((s) => <li key={s.ad}><div><h3>{s.name}</h3><p>{s.with}</p></div><button type="button" aria-label={`Add ${s.name} to my order`} onClick={() => add({ name: `${s.name} smoothie`, extras: [], cents: priceOf(s.ad) })}><Plus size={22} weight="bold" /></button></li>)}</ul>
          <p>{menu.mix} {menu.smoothieNote}</p>
        </div>
      </section>

      <p className="sr-only" role="status">{said}</p>
      {lines.length > 0 && <button type="button" className="tk-btn tk-open" onClick={() => slip.current?.showModal()}><Receipt size={22} weight="bold" /> {said ? "Added" : "My order"} <i>{lines.length}</i></button>}
      <dialog ref={slip} className="tk-slip" aria-label="My order" onClick={(e) => { if (e.target === slip.current) slip.current.close(); }}>
        <div>
          <header><h2>My order</h2><button type="button" aria-label="Close" onClick={() => slip.current?.close()}><X size={24} weight="bold" /></button></header>
          {lines.length === 0 ? <p>Nothing here yet.</p> : (
            <>
              <ul>{lines.map((l) => <li key={l.id}><div><b>{l.name}</b>{l.extras.map((x) => <span key={x}>{x}</span>)}</div><span>{l.cents === null ? "Ask" : formatPrice(l.cents)}</span><button type="button" aria-label={`Remove ${l.name}`} onClick={() => setLines(lines.filter((x) => x.id !== l.id))}><Trash size={20} /></button></li>)}</ul>
              {known > 0 && <p className="tk-sum"><span>{open ? "Total so far" : "Total"}</span><b>{formatPrice(known)}</b></p>}
              <p>Show this screen at the window. The team confirms the final price.</p>
              <button type="button" className="tk-btn" onClick={copy}>{copied === "yes" ? "Order copied" : live ? "Copy and open the chat" : "Copy my order"} {copied !== "yes" && <ArrowRight size={20} weight="bold" />}</button>
              {copied === "no" && <textarea readOnly rows={5} value={text} aria-label="Your order" onFocus={(e) => e.currentTarget.select()} />}
              <p role="status">{copied === "yes" ? "Now paste it in the conversation." : copied === "no" ? "Copy the text above and paste it in the conversation." : ""}</p>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
