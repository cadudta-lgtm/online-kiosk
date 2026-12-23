"use client";
// Pedido de orçamento de limpeza: o recado ao lado se escreve sozinho. Nenhum preço aparece aqui; quem dá é a empresa.
import { useEffect, useRef, useState } from "react";
import { Minus, Plus } from "@phosphor-icons/react";
import { isWeekend, longDate, nzToday, type Cleaner } from "@/lib/cleaners";

const OTHER = "Somewhere else";
type Pick2 = Pick<Cleaner, "suburbs" | "days"> & { cleans: { id: string; name: string; ad: string; home?: boolean; often?: string[]; sides?: string[] }[] };

export function CleanQuote({ cleaner, name, chat, live, start }: { cleaner: Pick2; name: string; chat: string; live: boolean; start?: string }) {
  const { cleans, suburbs, days } = cleaner;
  const [id, setId] = useState(cleans.some((c) => c.id === start) ? start! : cleans[0].id);
  const clean = cleans.find((c) => c.id === id)!;
  const [beds, setBeds] = useState(2);
  const [baths, setBaths] = useState(1);
  const [often, setOften] = useState("");
  const [side, setSide] = useState("Both");
  const [suburb, setSuburb] = useState("");
  const [other, setOther] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("Any time");
  const [notes, setNotes] = useState("");
  const [today, setToday] = useState(""); // depende do relógio: só no navegador
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const [float, setFloat] = useState(false);
  const root = useRef<HTMLElement>(null);

  useEffect(() => setToday(nzToday()), []);
  useEffect(() => setCopied(""), [id, beds, baths, often, side, suburb, other, date, time, notes]);
  // Botões de outras seções: data-clean escolhe a limpeza; data-suburb, o bairro.
  useEffect(() => {
    const on = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.<HTMLElement>("[data-clean], [data-suburb]");
      if (a?.dataset.clean) setId(a.dataset.clean);
      if (a?.dataset.suburb) setSuburb(a.dataset.suburb);
    };
    document.addEventListener("click", on);
    return () => document.removeEventListener("click", on);
  }, []);
  // Botão sempre à mão, menos onde já há um na tela.
  useEffect(() => {
    const seen = new Map<Element, boolean>();
    const io = new IntersectionObserver((es) => { es.forEach((e) => seen.set(e.target, e.isIntersecting)); setFloat(![...seen.values()].some(Boolean)); });
    [root.current!, ...document.querySelectorAll(".gs-hero-text, .gs-contact")].forEach((x) => io.observe(x));
    return () => io.disconnect();
  }, []);

  const closed = !!date && isWeekend(date);
  const freq = clean.often?.includes(often) ? often : "";
  const where = suburb === OTHER ? other.trim() : suburb;
  const s = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const text = [
    `Hi ${name}, I'd like a free quote.`,
    `Clean: ${clean.sides ? clean.ad.split(",")[0] : clean.ad}${freq ? `, ${freq.toLowerCase()}` : ""}${clean.sides ? (side === "Both" ? ", inside and outside" : `, ${side.toLowerCase()} only`) : ""}`,
    clean.home && `Home: ${s(beds, "bedroom")}, ${s(baths, "bathroom")}`,
    `Suburb: ${where || "not filled in yet"}`,
    `Day: ${date && !closed ? longDate(date) : "flexible"}${time !== "Any time" ? `, ${time.toLowerCase()}` : ""}`,
    notes.trim() && `Notes: ${notes.trim()}`,
  ].filter(Boolean) as string[];

  const send = async () => {
    try { await navigator.clipboard.writeText(text.join("\n")); setCopied("yes"); if (live) location.href = chat; }
    catch { setCopied("no"); }
  };
  const Step = ({ label, n, set, min, max }: { label: string; n: number; set: (n: number) => void; min: number; max: number }) => (
    <div className="gs-step" role="group" aria-label={label}>
      <span>{label}</span>
      <button type="button" aria-label={`Fewer ${label.toLowerCase()}`} disabled={n <= min} onClick={() => set(n - 1)}><Minus size={18} weight="bold" /></button>
      <output aria-live="polite">{n}</output>
      <button type="button" aria-label={`More ${label.toLowerCase()}`} disabled={n >= max} onClick={() => set(n + 1)}><Plus size={18} weight="bold" /></button>
    </div>
  );
  const Chips = ({ label, list, value, set }: { label: string; list: string[]; value: string; set: (v: string) => void }) => (
    <div className="gs-chips" role="group" aria-label={label}>{list.map((x) => <button key={x} type="button" aria-pressed={x === value} onClick={() => set(x)}>{x}</button>)}</div>
  );

  return (
    <section id="quote" className="gs-quote" ref={root}>
      <div className="gs-in gs-quote-in">
        <div className="gs-form">
          <h2>Get a free quote</h2>
          <fieldset>
            <legend>What needs cleaning?</legend>
            <Chips label="Type of clean" list={cleans.map((c) => c.name)} value={clean.name} set={(v) => setId(cleans.find((c) => c.name === v)!.id)} />
          </fieldset>
          {clean.home && <fieldset><legend>How big is the home?</legend><div className="gs-steps">{Step({ label: "Bedrooms", n: beds, set: setBeds, min: 1, max: 8 })}{Step({ label: "Bathrooms", n: baths, set: setBaths, min: 1, max: 6 })}</div></fieldset>}
          {clean.often && <fieldset><legend>How often?</legend><Chips label="How often" list={clean.often} value={freq} set={setOften} /></fieldset>}
          {clean.sides && <fieldset><legend>Which side of the glass?</legend><Chips label="Side of the glass" list={clean.sides} value={side} set={setSide} /></fieldset>}
          <fieldset>
            <legend>Where and when?</legend>
            <div className="gs-fields">
              <label>Suburb<select value={suburb} onChange={(e) => setSuburb(e.target.value)}><option value="">Choose a suburb</option>{suburbs.map((x) => <option key={x}>{x}</option>)}<option>{OTHER}</option></select></label>
              <label>Day you would like<input type="date" min={today || undefined} value={date} onChange={(e) => setDate(e.target.value)} aria-describedby="gs-day" /></label>
              {suburb === OTHER && <label className="gs-wide">Which suburb?<input type="text" maxLength={60} value={other} onChange={(e) => setOther(e.target.value)} /></label>}
            </div>
            <p id="gs-day" className={closed ? "gs-closed" : "gs-hint"} role="status">{closed ? "That is a weekend, and we are closed. Pick a weekday." : suburb === OTHER ? "Outside our usual suburbs. Ask anyway and we will tell you." : `We clean ${days}.`}</p>
            <Chips label="Time of day" list={["Any time", "Morning", "Afternoon"]} value={time} set={setTime} />
          </fieldset>
          <label className="gs-notes">Anything else? <textarea rows={3} maxLength={400} value={notes} placeholder={clean.home ? "Pets, parking, a very dirty oven" : "Type of place, size, access"} onChange={(e) => setNotes(e.target.value)} /></label>
        </div>
        <div className="gs-msg" id="message">
          <h3>Your request</h3>
          <div className="gs-msg-text">{text.map((l) => { const i = l.indexOf(": "); return i > 0 && i < 9 ? <p key={l.slice(0, i)}><b>{l.slice(0, i)}</b>{l.slice(i + 2)}</p> : <p key="hi">{l}</p>; })}</div>
          <button type="button" className="gs-btn" onClick={send}>{copied === "yes" ? "Request copied" : live ? "Copy and open the chat" : "Copy my request"}</button>
          {copied === "no" && <textarea readOnly rows={7} value={text.join("\n")} aria-label="Your request" onFocus={(e) => e.currentTarget.select()} />}
          <p className="gs-hint" role="status">{live ? "Paste it in the Kiosk chat. Quotes are free." : "Once the page is live, this goes to the Kiosk chat. Quotes are free."}</p>
        </div>
      </div>
      {float && <a className="gs-btn gs-float" href="#quote">Get a free quote</a>}
    </section>
  );
}
