"use client";
// Linha de produtos e pedido: cada embalagem entra por caixa e o recado para o chat se escreve sozinho. Sem preço.
import { useEffect, useRef, useState } from "react";
import { Minus, Plus } from "@phosphor-icons/react/dist/ssr";
import type { AcaiPack } from "@/lib/acaiRange";

type Item = AcaiPack & { href?: string };
const WHO = ["Shop", "Café or restaurant", "Gym or club", "Distributor", "For myself"];
const MAX = 99;

export function AcaiShop({ packs, name, chat, live }: { packs: Item[]; name: string; chat: string; live: boolean }) {
  const [qty, setQty] = useState<Record<string, number>>({});
  const [who, setWho] = useState("");
  const [city, setCity] = useState("");
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const [seen, setSeen] = useState(true);
  const box = useRef<HTMLElement>(null);
  const add = (id: string, d: number) => setQty((v) => ({ ...v, [id]: Math.min(MAX, Math.max(0, (v[id] ?? 0) + d)) }));
  const picked = packs.filter((p) => qty[p.id] > 0);
  const total = picked.reduce((n, p) => n + qty[p.id], 0);
  const cases = `${total} ${total === 1 ? "case" : "cases"}`;

  useEffect(() => setCopied(""), [qty, who, city]);
  // As receitas (fora daqui) também põem a embalagem no pedido.
  useEffect(() => {
    const on = (e: MouseEvent) => { const id = (e.target as Element).closest?.<HTMLElement>("[data-pack]")?.dataset.pack; if (id) setQty((v) => ({ ...v, [id]: Math.max(1, v[id] ?? 0) })); };
    document.addEventListener("click", on);
    return () => document.removeEventListener("click", on);
  }, []);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);

  const text = [
    `Hi ${name}, I'd like a quote${picked.length ? " for:" : "."}`,
    ...picked.map((p) => `${qty[p.id]} x ${p.ad} (${p.pack}, ${p.size})`),
    ...(who ? [`Buying as: ${who}`] : []),
    ...(city.trim() ? [`Deliver to: ${city.trim()}`] : []),
    "Please include stock, freight and delivery time.",
  ].join("\n");
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied("yes"); if (live) location.href = chat; } catch { setCopied("no"); }
  };
  const step = (p: Item) => (
    <div className="czl-step" role="group" aria-label={`Cases of ${p.name}`}>
      <button type="button" aria-label="One case less" onClick={() => add(p.id, -1)}><Minus size={18} weight="bold" /></button>
      <output>{qty[p.id]}</output>
      <button type="button" aria-label="One case more" onClick={() => add(p.id, 1)} disabled={qty[p.id] >= MAX}><Plus size={18} weight="bold" /></button>
    </div>
  );
  const card = (p: Item) => (
    <li key={p.id} className={`czl-card czl-${p.id}`} style={{ "--tone": p.tone, "--on": p.dark ? "#2b0f3a" : "#fff" } as React.CSSProperties}>
      <div className="czl-photo">
        <img src={p.img} alt={p.alt} width={p.w} height={p.h} loading="lazy" />
        {p.number && <span className="czl-num" aria-hidden="true"><small>Açaí</small>{p.number}</span>}
      </div>
      <div className="czl-info">
        <h4>{p.href ? <a href={p.href}>{p.name}</a> : p.name}</h4>
        <p className="czl-size">{p.pack}, {p.size}</p>
        <p>{p.text}</p>
        <p className="czl-made"><b>Made with</b> {p.made}.</p>
        <div className="czl-foot">
          {qty[p.id] > 0 ? step(p) : <button type="button" className="czl-btn" onClick={() => add(p.id, 1)}>Add a case</button>}
          {p.tag && <span>{p.tag}</span>}
        </div>
      </div>
    </li>
  );
  const groups = [["To drink", packs.filter((p) => p.kind === "drink")], ["To eat", packs.filter((p) => p.kind === "eat")]] as const;

  return (
    <>
      <section id="range" className="czl-range">
        <h2>Smoothies, juices, bars and cookies</h2>
        {groups.filter(([, list]) => list.length > 0).map(([title, list]) => <div key={title}><h3>{title}</h3><ul className={`czl-cards c${list.length}`}>{list.map(card)}</ul></div>)}
      </section>

      <section id="request" className="czl-request" ref={box}>
        <div className="czl-req-main">
          <h2>Ask for a quote</h2>
          <p>Prices depend on how much you need and where it is going. Tell the brand both and they reply with a quote.</p>
          {picked.length === 0
            ? <p className="czl-empty">No cases yet. <a href="#range">Choose from the range</a>, or just send your question.</p>
            : <ul className="czl-lines">{picked.map((p) => <li key={p.id}><img src={p.img} alt="" width={p.w} height={p.h} /><div><b>{p.name}</b><span>{p.pack}, {p.size}</span></div>{step(p)}</li>)}</ul>}
          <fieldset><legend>Who is it for?</legend><div className="czl-chips">{WHO.map((w) => <button key={w} type="button" aria-pressed={who === w} onClick={() => setWho(who === w ? "" : w)}>{w}</button>)}</div></fieldset>
          <label>Where should it go?<input type="text" maxLength={80} value={city} placeholder="City and country" onChange={(e) => setCity(e.target.value)} /></label>
        </div>
        <div className="czl-note">
          <h3>Your message</h3>
          <pre>{text}</pre>
          <button type="button" className="czl-btn sun" onClick={copy}>{copied === "yes" ? "Message copied" : live ? "Copy and open the chat" : "Copy my message"}</button>
          <p role="status">{copied === "yes" ? "Now paste it in the conversation." : copied === "no" ? "Select the text above and copy it." : "You only have to paste it in the conversation."}</p>
        </div>
      </section>
      {total > 0 && !seen && <a className="czl-btn sun czl-float" href="#request">{cases} in your request</a>}
    </>
  );
}
