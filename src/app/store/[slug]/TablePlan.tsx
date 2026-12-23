"use client";
// Pedido de mesa: pessoas, dia e hora viram um recado pronto para o chat do Kiosk. Quem quiser resolver na hora usa a reserva on-line do restaurante.
import { isHoliday } from "./HolidayOpen";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Rodizio } from "@/lib/rodizio";
import { clock, openDays } from "@/lib/shifts";

export function Stepper({ label, note, value, min = 0, max = 40, onChange }: { label: string; note?: string; value: number; min?: number; max?: number; onChange: (n: number) => void }) {
  return (
    <div className="mu-step">
      <span>{label}{note && <small>{note}</small>}</span>
      <div role="group" aria-label={label}>
        <button type="button" aria-label={`One less: ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
        <output>{value}</output>
        <button type="button" aria-label={`One more: ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
      </div>
    </div>
  );
}

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function TablePlan({ house, name, chat, live, cta }: { house: Pick<Rodizio, "shifts" | "minutes" | "bookUrl">; name: string; chat: string; live: boolean; cta: string }) {
  // A última mesa entra a tempo de fazer o serviço inteiro. openDays já guarda uma hora antes de fechar.
  const sittings = useMemo(() => Object.fromEntries(Object.entries(house.shifts).map(([d, list]) => [d, list.map(([a, b]) => [a, b - (house.minutes - 60)] as [number, number])])), [house]);
  // As datas dependem do relógio: só aparecem no navegador, para o HTML do servidor não divergir.
  const [days, setDays] = useState<ReturnType<typeof openDays>>([]);
  useEffect(() => setDays(openDays(sittings, 6)), [sittings]);
  const [adults, setAdults] = useState(2);
  const [kids, setKids] = useState(0);
  const [vege, setVege] = useState(0);
  const [key, setKey] = useState("");
  const [time, setTime] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const [float, setFloat] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  const day = days.find((x) => x.key === key);
  const all = adults + kids;
  const veg = Math.min(vege, all);
  const people = [count(adults, "adult", "adults"), ...(kids ? [count(kids, "child", "children")] : [])].join(" and ");
  const when = day ? `${day.label === "Today" || day.label === "Tomorrow" ? `${day.label}, ` : `${day.label} `}${day.date}${time !== null ? ` at ${clock(time)}` : ""}` : "";
  const rows: [string, string][] = [["Table for", people], ["When", when ? (time === null ? `${when}, time not chosen yet` : when) : "Not chosen yet"], ...(veg ? [["Vegetarian", String(veg)] as [string, string]] : []), ...(notes.trim() ? [["Notes", notes.trim()] as [string, string]] : [])];
  const text = [`Hi ${name}! I'd like to book a table.`, ...rows.map(([k, v]) => `${k}: ${v}`), "Can you confirm, please?"].join("\n");
  useEffect(() => setCopied(""), [text]);

  // No celular o botão acompanha a página, menos onde já há um na tela.
  useEffect(() => {
    const seen = new Map<Element, boolean>();
    const io = new IntersectionObserver((es) => { es.forEach((e) => seen.set(e.target, e.isIntersecting)); setFloat(![...seen.values()].some(Boolean)); });
    [root.current!, ...document.querySelectorAll(".mu-hero, .mu-visit")].forEach((x) => io.observe(x));
    return () => io.disconnect();
  }, []);

  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied("yes"); if (live) location.href = chat; } catch { setCopied("no"); }
  };

  return (
    <div className="mu-plan" ref={root}>
      <div className="mu-form">
        <Stepper label="Adults" value={adults} min={1} onChange={setAdults} />
        <Stepper label="Kids" note="Tell us their ages in the notes" value={kids} onChange={setKids} />
        <Stepper label="Vegetarians" note="They get a full menu of their own" value={veg} max={all} onChange={setVege} />
        <fieldset>
          <legend>Day</legend>
          <div className="mu-days">{days.map((x) => <button key={x.key} type="button" aria-pressed={x.key === key} onClick={() => { setKey(x.key); if (time !== null && !x.times.includes(time)) setTime(null); }}><b>{x.label}</b>{x.date}</button>)}</div>
          {isHoliday(key) && <p className="mu-hint">Holiday hours may be different. The restaurant will confirm.</p>}
        </fieldset>
        {day && (
          <fieldset>
            <legend>Time</legend>
            {[["Lunch", day.times.filter((x) => x < 960)], ["Dinner", day.times.filter((x) => x >= 960)]].map(([label, list]) => (list as number[]).length > 0 && (
              <div key={label as string} className="mu-times"><span>{label as string}</span><div>{(list as number[]).map((x) => <button key={x} type="button" aria-pressed={x === time} onClick={() => setTime(x)}>{clock(x)}</button>)}</div></div>
            ))}
          </fieldset>
        )}
        <label>Anything we should know?<textarea rows={2} maxLength={400} value={notes} placeholder="Birthday, allergies, high chair" onChange={(e) => setNotes(e.target.value)} /></label>
      </div>
      <div className="mu-slip">
        <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <button type="button" className="mu-btn" onClick={copy}>{copied === "yes" ? "Request copied" : live ? "Copy and open the chat" : "Copy my request"}</button>
        {copied === "no" && <textarea readOnly rows={5} value={text} aria-label="Your request" onFocus={(e) => e.currentTarget.select()} />}
        <p className="mu-hint" role="status">{copied === "yes" ? "Now paste it in the conversation." : copied === "no" ? "Copy the text above and paste it in the conversation." : "It copies your request, ready to paste in the conversation. The restaurant confirms the table."}</p>
        <a className="mu-link" href={house.bookUrl} target="_blank" rel="noopener noreferrer">Or book online now</a>
      </div>
      {float && <a href="#table" className="mu-btn mu-float">{cta}</a>}
    </div>
  );
}
