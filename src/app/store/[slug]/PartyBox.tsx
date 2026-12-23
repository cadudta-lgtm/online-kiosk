"use client";
// Caixa de festa: quatro partes de 25, uma por sabor. A foto é da mesa servida pela casa; o pedido pronto segue para o chat do Kiosk.
import { useEffect, useMemo, useState } from "react";
import type { House } from "@/lib/storefronts";
import { nzNow, pausedNow } from "@/lib/shifts";

const PARTS = 4;
export function PartyBox({ house, name, chat, live }: { house: House; name: string; chat: string; live: boolean }) {
  const party = house.party!;
  const [kind, setKind] = useState(0);
  const [parts, setParts] = useState<number[][]>(() => party.boxes.map(() => []));
  const [option, setOption] = useState(0);
  const [date, setDate] = useState("");
  const [min, setMin] = useState("");
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  useEffect(() => {
    const { y, m, d } = nzNow();
    const soon = new Date(Date.UTC(y, m - 1, d + party.leadDays)).toISOString().slice(0, 10);
    const back = pausedNow(house.pause)?.until;
    setMin(back && back > soon ? back : soon);
  }, [house.pause, party.leadDays]);

  // a foto da outra caixa já fica pronta para a troca
  useEffect(() => {
    const t = setTimeout(() => party.boxes.forEach((b) => { new Image().src = b.img; }), 2500);
    return () => clearTimeout(t);
  }, [party.boxes]);

  const box = party.boxes[kind], mine = parts[kind], each = box.pieces / PARTS;
  const change = (list: number[]) => setParts(parts.map((p, i) => (i === kind ? list : p)));
  const add = (f: number) => { if (mine.length < PARTS) change([...mine, f]); };
  const drop = (f: number) => { const at = mine.lastIndexOf(f); if (at >= 0) change(mine.filter((_, i) => i !== at)); };
  const count = (f: number) => mine.filter((x) => x === f).length;
  const nice = date ? new Date(`${date}T00:00:00Z`).toLocaleDateString("en-NZ", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" }) : "";
  const late = !!date && !!min && date < min;
  const text = useMemo(() => [
    `Hi ${name}! I'd like to order a party box.`,
    `${box.name}, ${box.pieces} ${box.unit} ($${box.price})${box.options ? `, ${box.options[option].toLowerCase()}` : ""}:`,
    ...[...new Set(mine)].map((f) => `- ${mine.filter((x) => x === f).length * each} ${box.flavours[f]}`),
    ...(nice ? [`For ${nice}.`] : []),
    "Can you confirm, please?",
  ].join("\n"), [name, box, option, mine, each, nice]);
  useEffect(() => setCopied(""), [text]);
  const full = mine.length === PARTS, ready = full && !!date && !late;
  const send = async () => {
    try { await navigator.clipboard.writeText(text); setCopied("yes"); if (live) location.assign(chat); } catch { setCopied("no"); }
  };

  return (
    <div className="ch-party-in">
      <figure className="ch-box">
        <img key={box.img} src={box.img} alt={box.alt} loading="lazy" style={{ objectPosition: box.pos }} />
        <figcaption aria-live="polite">
          <b>{full ? `${box.pieces} ${box.unit}, $${box.price}` : `${mine.length * each} of ${box.pieces} ${box.unit}`}</b>
          <span className="ch-parts" aria-hidden="true">{Array.from({ length: PARTS }, (_, p) => <i key={p} className={p < mine.length ? "on" : undefined} />)}</span>
          <small>{mine.length ? [...new Set(mine)].map((f) => `${count(f) * each} ${box.flavours[f]}`).join(", ") : `Choose ${PARTS} flavours, ${each} of each`}</small>
        </figcaption>
      </figure>

      <div className="ch-party-form">
        <div className="ch-kinds" role="group" aria-label="Kind of box">
          {party.boxes.map((b, i) => <button key={b.name} type="button" aria-pressed={i === kind} onClick={() => setKind(i)}><b>{b.name}</b><small>{b.pieces} {b.unit}</small></button>)}
        </div>
        <ul className="ch-flavours">
          {box.flavours.map((f, i) => {
            const n = count(i);
            return (
              <li key={f} className={n ? "on" : undefined}>
                <button type="button" className="ch-add" disabled={full} onClick={() => add(i)} aria-label={`Add ${each} ${f}`}>
                  <i aria-hidden="true">+</i><span>{f}</span>
                </button>
                {n > 0 && <><b>{n * each}</b><button type="button" className="ch-less" onClick={() => drop(i)} aria-label={`Remove ${each} ${f}`}>−</button></>}
              </li>
            );
          })}
        </ul>
        <div className="ch-party-end">
          {box.options && (
            <div className="ch-seg" role="group" aria-label="How you want it">
              {box.options.map((o, i) => <button key={o} type="button" aria-pressed={i === option} onClick={() => setOption(i)}>{o}</button>)}
            </div>
          )}
          <label>Party day <input type="date" min={min} value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <button type="button" className="ch-btn" disabled={!ready} onClick={send}>
            {!full ? `Choose ${PARTS - mine.length} more` : !date ? "Pick the day" : late ? "Choose a later day" : copied === "yes" ? "Order copied" : live ? "Copy and open the chat" : "Copy my order"}
          </button>
          {copied === "no" && <textarea readOnly rows={7} value={text} aria-label="Your order" onFocus={(e) => e.currentTarget.select()} />}
          <p className="ch-small">Order at least {party.leadDays} days ahead. {live ? `Paste it in the Kiosk chat and ${name} confirms.` : "Once the page is live, customers send this in the Kiosk chat."}</p>
        </div>
      </div>
    </div>
  );
}
