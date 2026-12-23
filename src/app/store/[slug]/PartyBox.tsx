"use client";
// Caixa de festa: quatro partes de 25, uma por sabor. O desenho da caixa vai se enchendo e o pedido pronto segue para o chat do Kiosk.
import { useEffect, useMemo, useState } from "react";
import type { House, PartyBoxKind } from "@/lib/storefronts";
import { nzNow, pausedNow } from "@/lib/shifts";

const PARTS = 4;
type Shape = PartyBoxKind["flavours"][number]["shape"];

/** Uma peça de 20 x 20, desenhada a partir do centro. */
function Piece({ shape, color }: { shape: Shape; color: string }) {
  const shade = { fill: "#000", opacity: 0.13 }, light = { fill: "#fff", opacity: 0.32 };
  if (shape === "drop") return <><path d="M0-9.4C2.4-5 7.6-1.6 7.6 3.4A7.6 6 0 0 1-7.6 3.4C-7.6-1.6-2.4-5 0-9.4Z" fill={color} /><path d="M7.4 1.8A7.6 6.2 0 0 1-6 6.6C1 7.6 5.4 5 5.6-1.4Z" {...shade} /><ellipse cx="-2.8" cy="0" rx="1.4" ry="2.8" transform="rotate(20 -2.8 0)" {...light} /></>;
  if (shape === "moon") return <><path d="M-9 3.6A9 9 0 0 1 9 3.6Q9 5.6 7 5.6H-7Q-9 5.6-9 3.6Z" fill={color} /><path d="M-7 5.6H7Q9 5.6 9 3.6L8.6 1.6Q0 4.6-8.6 1.6L-9 3.6Q-9 5.6-7 5.6Z" {...shade} /><path d="M-5.4-1.4A7 7 0 0 1 0-3.6" fill="none" stroke="#fff" strokeOpacity=".4" strokeWidth="1.6" strokeLinecap="round" /></>;
  if (shape === "pie") return <><circle r="8.6" fill={color} /><circle r="8.6" fill="none" stroke="#000" strokeOpacity=".16" strokeWidth="2.4" strokeDasharray="2.2 1.6" /><circle r="5.4" {...light} /></>;
  if (shape === "pastel") return <><rect x="-9" y="-6.4" width="18" height="12.8" rx="1.6" fill={color} /><rect x="-7.6" y="-5" width="15.2" height="10" rx="1" fill="none" stroke="#000" strokeOpacity=".18" strokeWidth="1.3" strokeDasharray="1.4 1.4" /><ellipse cx="-1.6" cy="-.6" rx="4" ry="2.2" {...light} /></>;
  if (shape === "truffle") return <><circle r="9" fill="#fff" /><circle r="9" fill="none" stroke="#d9cfc0" strokeWidth="1.6" strokeDasharray="1.8 1.4" /><circle r="6.7" fill={color} stroke="#000" strokeOpacity=".1" /><circle cx="-2.2" cy="-2.4" r="1.7" {...light} /></>;
  return <><circle r="8" fill={color} /><path d="M7.7-2A8 8 0 0 1-4 6.93Q4.6 5.6 7.7-2Z" {...shade} /><ellipse cx="-2.8" cy="-3.2" rx="2.4" ry="1.6" transform="rotate(-35 -2.8 -3.2)" {...light} /></>;
}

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
    ...[...new Set(mine)].map((f) => `- ${mine.filter((x) => x === f).length * each} ${box.flavours[f].name}`),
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
      <div className="ch-box">
        <svg viewBox="0 0 460 460" role="img" aria-label={mine.length ? `Box with ${[...new Set(mine)].map((f) => `${count(f) * each} ${box.flavours[f].name}`).join(", ")}` : "Empty box"}>
          <rect x="4" y="4" width="452" height="452" rx="16" fill="#c99c63" /><rect x="12" y="12" width="436" height="436" rx="10" fill="#b4854c" /><rect x="18" y="18" width="424" height="424" rx="7" fill="#fdf8ee" />
          {Array.from({ length: PARTS }, (_, p) => {
            const f = mine[p], x = 24 + (p % 2) * 208, y = 24 + Math.floor(p / 2) * 208;
            return (
              <g key={p} transform={`translate(${x} ${y})`}>
                {f === undefined ? <><rect x="7" y="7" width="190" height="190" rx="12" fill="none" stroke="#d8c7a8" strokeWidth="2.5" strokeDasharray="8 8" /><text x="102" y="111" textAnchor="middle">{each}</text></>
                  : <g key={`${kind}-${f}`} className="ch-fill">{Array.from({ length: 25 }, (_, i) => (
                    <g key={i} transform={`translate(${22 + (i % 5) * 40} ${22 + Math.floor(i / 5) * 40}) rotate(${((i * 37) % 25) - 12}) scale(1.95)`}><g style={{ animationDelay: `${i * 14}ms` }}><Piece {...box.flavours[f]} /></g></g>
                  ))}</g>}
              </g>
            );
          })}
        </svg>
        <p aria-live="polite">{mine.length * each} of {box.pieces} {box.unit}</p>
      </div>

      <div className="ch-party-form">
        <div className="ch-kinds" role="group" aria-label="Kind of box">
          {party.boxes.map((b, i) => <button key={b.name} type="button" aria-pressed={i === kind} onClick={() => setKind(i)}><b>{b.name}</b><small>{b.pieces} {b.unit}, ${b.price}</small></button>)}
        </div>
        <ul className="ch-flavours">
          {box.flavours.map((f, i) => {
            const n = count(i);
            return (
              <li key={f.name} className={n ? "on" : undefined}>
                <button type="button" className="ch-add" disabled={full} onClick={() => add(i)} aria-label={`Add ${each} ${f.name}`}>
                  <svg viewBox="-11 -11 22 22" aria-hidden="true"><Piece {...f} /></svg><span>{f.name}</span>
                </button>
                {n > 0 && <><b>{n * each}</b><button type="button" className="ch-less" onClick={() => drop(i)} aria-label={`Remove ${each} ${f.name}`}>−</button></>}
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
