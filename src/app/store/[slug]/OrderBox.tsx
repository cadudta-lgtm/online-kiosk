"use client";
// Caixa de pedido: o cliente junta os produtos, vê quanto falta para a entrega grátis e leva a lista para o chat.
// Fica só no navegador dele (localStorage). Não é pagamento: o pedido se combina no chat do Kiosk.
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";

type Line = { id: string; title: string; cents: number; img?: string; n: number };
export type BoxItem = Omit<Line, "n">;
const NONE: Line[] = [];
const EVENT = "kiosk-box";
let cache: { key: string; raw: string; lines: Line[] } = { key: "", raw: "", lines: NONE };

const keyOf = (shop: string) => `kiosk-box:${shop}`;
function read(shop: string): Line[] {
  const key = keyOf(shop);
  let raw = "";
  try { raw = localStorage.getItem(key) ?? ""; } catch { return cache.key === key ? cache.lines : NONE; }
  if (cache.key === key && cache.raw === raw) return cache.lines;
  let lines = NONE;
  try { const v = JSON.parse(raw || "[]"); if (Array.isArray(v)) lines = v.filter((l) => l?.id && l.n > 0 && Number.isFinite(l.cents)); } catch { /* lista estragada: começa vazia */ }
  cache = { key, raw, lines };
  return lines;
}
function write(shop: string, lines: Line[]) {
  const raw = JSON.stringify(lines);
  try { localStorage.setItem(keyOf(shop), raw); cache = { key: keyOf(shop), raw, lines }; } catch { cache = { key: keyOf(shop), raw: "", lines }; }
  dispatchEvent(new Event(EVENT));
}
const subscribe = (f: () => void) => {
  addEventListener(EVENT, f);
  addEventListener("storage", f);
  return () => { removeEventListener(EVENT, f); removeEventListener("storage", f); };
};
const useBox = (shop: string) => useSyncExternalStore(subscribe, () => read(shop), () => NONE);
function change(shop: string, item: BoxItem, by: number) {
  const lines = read(shop);
  const old = lines.find((l) => l.id === item.id);
  const n = Math.min(99, (old?.n ?? 0) + by);
  write(shop, old ? lines.map((l) => (l.id === item.id ? { ...l, ...item, n } : l)).filter((l) => l.n > 0) : n > 0 ? [...lines, { ...item, n }] : lines);
}
const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;

export function AddToBox({ shop, items, label }: { shop: string; items: BoxItem[]; label?: string }) {
  const lines = useBox(shop);
  const n = items.length === 1 ? lines.find((l) => l.id === items[0].id)?.n ?? 0 : 0;
  const all = items.length > 1 && items.every((x) => lines.some((l) => l.id === x.id));
  if (n > 0) return (
    <span className="wd-qty" role="group" aria-label={`${items[0].title} in your box`}>
      <button type="button" aria-label="One less" onClick={() => change(shop, items[0], -1)}>−</button>
      <output>{n}</output>
      <button type="button" aria-label="One more" onClick={() => change(shop, items[0], 1)}>+</button>
    </span>
  );
  return (
    <button type="button" className="wd-add" disabled={all} aria-label={label ? undefined : `Add ${items[0].title} to your box`} onClick={() => items.forEach((x) => { if (!read(shop).some((l) => l.id === x.id)) change(shop, x, 1); })}>
      {all ? "In your box" : label ?? "Add"}
    </button>
  );
}

export function OrderBox({ shop, name, freeOver, chat, live }: { shop: string; name: string; freeOver: number; chat: string; live: boolean }) {
  const lines = useBox(shop);
  const dialog = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const count = lines.reduce((t, l) => t + l.n, 0);
  const total = lines.reduce((t, l) => t + l.n * l.cents, 0);
  const left = freeOver * 100 - total;
  const text = `Hi ${name}! I'd like to order:\n${lines.map((l) => `${l.n} x ${l.title} (${money(l.cents)})`).join("\n")}\nTotal: ${money(total)}, before delivery.`;
  useEffect(() => { setCopied(""); if (count === 0) dialog.current?.close(); }, [count]);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied("yes"); } catch { setCopied("no"); }
  };
  if (count === 0) return null;
  const free = left <= 0 ? "Free delivery" : `${money(left)} to free delivery`;
  return (
    <>
      <button type="button" className="wd-bar" onClick={() => dialog.current?.showModal()}>
        <b>{count}</b><span><strong>Your box, {money(total)}</strong><small>{free}</small></span><em>Open</em>
      </button>
      <dialog ref={dialog} className="wd-box" aria-labelledby="wd-box-title" onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }}>
        <div>
          <header><h2 id="wd-box-title">Your box</h2><button type="button" aria-label="Close" onClick={() => dialog.current?.close()}>×</button></header>
          <p className="wd-free">{left <= 0 ? "Delivery is free for this order." : <>Add <b>{money(left)}</b> more for free delivery.</>}<progress max={freeOver * 100} value={Math.min(total, freeOver * 100)} aria-label="Progress to free delivery" /></p>
          <ul>
            {lines.map((l) => (
              <li key={l.id}>
                {l.img ? <img src={l.img} alt="" /> : <span />}
                <div><b>{l.title}</b><small>{money(l.cents * l.n)}</small></div>
                <AddToBox shop={shop} items={[{ id: l.id, title: l.title, cents: l.cents, img: l.img }]} />
              </li>
            ))}
          </ul>
          <p className="wd-total"><span>Total before delivery</span><b>{money(total)}</b></p>
          <button type="button" className="sf-btn" onClick={copy}>{copied === "yes" ? "List copied" : "Copy my list"}</button>
          {copied === "no" && <textarea readOnly rows={5} value={text} aria-label="Your list" onFocus={(e) => e.currentTarget.select()} />}
          {live ? <p>Then <Link href={chat}>open the chat</Link> and paste it. {name} confirms stock, delivery and payment with you.</p>
            : <p>Once the shop is live, customers paste this list in the Kiosk chat to order.</p>}
        </div>
      </dialog>
    </>
  );
}
