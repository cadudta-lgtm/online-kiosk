"use client";
// Cardápio com pedido: cada toque soma um prato, e o pedido vira um recado pronto para o chat do Kiosk ou para ler no telefone.
import { useEffect, useRef, useState } from "react";
import { Minus, Phone, Plus, X } from "@phosphor-icons/react";
import type { Dish } from "@/lib/pampa";

export function PampaOrder({ dishes, name, chat, live, phone, tel }: { dishes: Dish[]; name: string; chat: string; live: boolean; phone: string; tel: string }) {
  const [count, setCount] = useState<Record<string, number>>({});
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const sheet = useRef<HTMLDialogElement>(null);
  const change = (ad: string, by: number) => setCount((v) => ({ ...v, [ad]: Math.min(20, Math.max(0, (v[ad] ?? 0) + by)) }));
  const lines = dishes.filter((d) => count[d.ad] > 0);
  const total = lines.reduce((n, d) => n + count[d.ad], 0);
  const text = [`Hi ${name}! I'd like to order:`, ...lines.map((d) => `${count[d.ad]} x ${d.name}`), ...(note.trim() ? [`Note: ${note.trim()}`] : []), "When could I pick it up, and what's the total?"].join("\n");
  useEffect(() => setCopied(""), [text]);
  useEffect(() => { if (total === 0) sheet.current?.close(); }, [total]);
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied("yes"); if (live) location.href = chat; } catch { setCopied("no"); } };
  const stepper = (d: Dish) => (
    <span className="pa-step">
      <button type="button" aria-label={`One less ${d.name}`} onClick={() => change(d.ad, -1)}><Minus size={18} weight="bold" /></button>
      <b>{count[d.ad]}</b>
      <button type="button" aria-label={`One more ${d.name}`} onClick={() => change(d.ad, 1)}><Plus size={18} weight="bold" /></button>
    </span>
  );
  return (
    <>
      <ul className="pa-dishes">
        {dishes.map((d) => (
          <li key={d.ad} className={d.big ? "big" : d.wide ? "wide" : d.shot ? undefined : "plain"}>
            {d.shot && <img src={d.shot.img} alt={d.shot.alt} style={{ objectPosition: d.shot.pos }} loading="lazy" />}
            <div><h3>{d.name}</h3><p>{d.text}</p>{count[d.ad] > 0 ? stepper(d) : <button type="button" className="pa-add" aria-label={`Add ${d.name}`} onClick={() => change(d.ad, 1)}><Plus size={18} weight="bold" /> Add</button>}</div>
          </li>
        ))}
      </ul>
      <p className="sr-only" role="status">{total > 0 ? `${total} in your order` : ""}</p>
      {total > 0 && <button type="button" className="pa-btn pa-open" onClick={() => sheet.current?.showModal()}>Your order <i>{total}</i></button>}
      <dialog ref={sheet} className="pa-sheet" aria-label="Your order" onClick={(e) => { if (e.target === sheet.current) sheet.current.close(); }}>
        <div>
          <div className="pa-sheet-top"><h2>Your order</h2><button type="button" aria-label="Close" onClick={() => sheet.current?.close()}><X size={24} weight="bold" /></button></div>
          <ul>{lines.map((d) => <li key={d.ad}><span>{d.name}</span>{stepper(d)}</li>)}</ul>
          <label>Anything to change?<input type="text" maxLength={160} value={note} placeholder="No egg on one of them" onChange={(e) => setNote(e.target.value)} /></label>
          <button type="button" className="pa-btn" onClick={copy}>{copied === "yes" ? "Order copied" : live ? "Copy and open the chat" : "Copy my order"}</button>
          <a href={`tel:${tel}`} className="pa-link"><Phone size={20} weight="bold" /> Or call it in: {phone}</a>
          {copied === "no" && <textarea readOnly rows={6} value={text} aria-label="Your order as text" onFocus={(e) => e.currentTarget.select()} />}
          <p role="status">{copied === "yes" ? "Now paste it in the conversation." : copied === "no" ? "Copy the text above and paste it in the conversation." : "The trailer confirms the pick-up time and the total."}</p>
        </div>
      </dialog>
    </>
  );
}
