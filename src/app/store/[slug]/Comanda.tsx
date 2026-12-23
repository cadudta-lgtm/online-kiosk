"use client";
// Comanda: o cliente escolhe mesa e tábua, o papel vai se preenchendo, e o texto pronto segue para o chat do Kiosk.
// É um pedido, não uma reserva confirmada: quem confirma é o restaurante.
import { useEffect, useMemo, useRef, useState } from "react";
import type { House } from "@/lib/storefronts";
import { clock, openDays, pausedNow } from "@/lib/shifts";

const MAX_PEOPLE = 20;
const toggle = (list: string[], x: string, max: number) => (list.includes(x) ? list.filter((v) => v !== x) : list.length < max ? [...list, x] : list);

function Picks({ legend, options, value, max, onChange }: { legend: string; options: { name: string; text?: string }[]; value: string[]; max: number; onChange: (v: string[]) => void }) {
  const full = value.length >= max;
  return (
    <fieldset className="br-picks">
      <legend>{legend} <span aria-live="polite">{value.length} of {max}</span></legend>
      <div>
        {options.map((o) => {
          const on = value.includes(o.name);
          return (
            <button key={o.name} type="button" aria-pressed={on} disabled={full && !on} onClick={() => onChange(toggle(value, o.name, max))}>
              <b>{o.name}</b>{o.text && <small>{o.text}</small>}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function Comanda({ house, name, chat, live, cta }: { house: House; name: string; chat: string; live: boolean; cta: string }) {
  const board = house.board;
  // As datas dependem do relógio: só aparecem no navegador, para o HTML do servidor não divergir.
  const [days, setDays] = useState<ReturnType<typeof openDays>>([]);
  const [off, setOff] = useState<House["pause"]>();
  useEffect(() => { setDays(openDays(house.shifts, 10, new Date(), house.pause)); setOff(pausedNow(house.pause)); }, [house.shifts, house.pause]);
  const [people, setPeople] = useState(2);
  const [dayKey, setDayKey] = useState("");
  const [time, setTime] = useState<number | null>(null);
  const [size, setSize] = useState<number | null>(null);
  const [meats, setMeats] = useState<string[]>([]);
  const [sauces, setSauces] = useState<string[]>([]);
  const [sides, setSides] = useState<string[]>([]);
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const [barHidden, setBarHidden] = useState(true);
  const [started, setStarted] = useState(false);
  const paper = useRef<HTMLDivElement>(null);

  const day = days.find((d) => d.key === dayKey);
  const chosen = board?.sizes.find((s) => s.people === size);
  const text = useMemo(() => [
    `Hi ${name}! I'd like to book a table.`,
    `${people} ${people === 1 ? "person" : "people"}${day ? `, ${day.label === "Today" || day.label === "Tomorrow" ? "" : `${day.label} `}${day.date}` : ""}${time !== null ? ` at ${clock(time)}` : ""}, ${house.places[0].name}.`,
    ...(chosen ? [
      `Sharing board for ${chosen.people} ($${chosen.price}).`,
      ...(meats.length ? [`Meats: ${meats.join(", ")}.`] : []),
      ...(sauces.length ? [`Sauces: ${sauces.join(", ")}.`] : []),
      ...(sides.length ? [`Sides: ${sides.join(", ")}.`] : []),
    ] : []),
    "Can you confirm, please?",
  ].join("\n"), [name, people, day, time, chosen, meats, sauces, sides, house.places]);
  useEffect(() => setCopied(""), [text]);

  // Um botão da página com data-book-day="6" já deixa o próximo sábado escolhido.
  useEffect(() => {
    const pick = (e: MouseEvent) => {
      const want = (e.target as Element).closest?.("[data-book-day]")?.getAttribute("data-book-day");
      const next = want && days.find((d) => new Date(d.key).getUTCDay() === Number(want));
      if (next) { setStarted(true); setDayKey(next.key); setTime((t) => (t !== null && next.times.includes(t) ? t : null)); }
    };
    document.addEventListener("click", pick);
    return () => document.removeEventListener("click", pick);
  }, [days]);

  // No celular o papel fica abaixo das escolhas: a barra do rodapé mostra o andamento, menos quando o papel ou os botões da capa já estão na tela.
  useEffect(() => {
    const seen = new Set<Element>();
    const o = new IntersectionObserver((list) => {
      for (const e of list) if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target);
      setBarHidden(seen.size > 0);
    }, { threshold: 0.1 });
    for (const el of [paper.current, document.querySelector(".br-hero-text, .ch-text .ch-btn")]) if (el) o.observe(el);
    return () => o.disconnect();
  }, []);

  const ready = !!day && time !== null;
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied("yes"); return true; } catch { setCopied("no"); return false; }
  };
  const send = async () => { if ((await copy()) && live) location.assign(chat); };
  const pickSize = (n: number) => { setStarted(true); setSize(size === n ? null : n); };
  const summary = ready ? `${people} ${people === 1 ? "person" : "people"}, ${day.label} ${clock(time)}` : started ? "Pick a day and time" : `${house.places[0].name}, North Shore`;

  return (
    <section className="br-order" aria-label={board ? "Book a table and plan your board" : "Book a table"}>
      <div className="br-choose">
        <div id="table">
          <h2>Your table</h2>
          {off?.note && <p className="br-hint br-pause">{off.note}</p>}
          <div className="br-people">
            <span id="br-people">How many people?</span>
            <div role="group" aria-labelledby="br-people">
              <button type="button" aria-label="One less" disabled={people <= 1} onClick={() => { setPeople(people - 1); setStarted(true); }}>−</button>
              <output>{people}</output>
              <button type="button" aria-label="One more" disabled={people >= MAX_PEOPLE} onClick={() => { setPeople(people + 1); setStarted(true); }}>+</button>
            </div>
          </div>
          <div className="br-days" role="group" aria-label="Day">
            {days.map((d) => (
              <button key={d.key} type="button" aria-pressed={d.key === dayKey} onClick={() => { setStarted(true); setDayKey(d.key); if (time !== null && !d.times.includes(time)) setTime(null); }}>
                <b>{d.label}</b><small>{d.date}</small>
              </button>
            ))}
          </div>
          {day ? (
            <div className="br-times" role="group" aria-label="Time">
              {[[day.times.some((t) => t >= 960) ? "Lunch" : "Time", day.times.filter((t) => t < 960)], ["Dinner", day.times.filter((t) => t >= 960)]].map(([label, list]) => (list as number[]).length > 0 && (
                <div key={label as string}><span>{label as string}</span>{(list as number[]).map((t) => <button key={t} type="button" aria-pressed={t === time} onClick={() => setTime(t)}>{clock(t)}</button>)}</div>
              ))}
            </div>
          ) : <p className="br-hint">Choose a day to see the times.</p>}
          {/-(12-2[5-8]|01-0[1-4])$/.test(dayKey) && <p className="br-hint br-holiday">Holiday hours may be different. The team will confirm.</p>}
        </div>

        {board && (
          <div id="board">
            <h2>Build your board</h2>
            <p className="br-hint">Optional. Choose now and the kitchen knows what you&rsquo;re after.</p>
            <div className="br-sizes" role="group" aria-label="Board size">
              {board.sizes.map((s) => (
                <button key={s.people} type="button" aria-pressed={size === s.people} onClick={() => pickSize(s.people)}><b>For {s.people}</b><small>{board.pick} meats, {board.pickSauces} sauces, {board.pickSides} sides</small></button>
              ))}
            </div>
            {chosen && (
              <>
                <Picks legend="Meats" options={board.meats} value={meats} max={board.pick} onChange={setMeats} />
                <Picks legend="Sauces" options={board.sauces.map((n) => ({ name: n }))} value={sauces} max={board.pickSauces} onChange={setSauces} />
                <Picks legend="Sides" options={board.sides.map((n) => ({ name: n }))} value={sides} max={board.pickSides} onChange={setSides} />
              </>
            )}
          </div>
        )}
      </div>

      <div className="br-paper-wrap">
        <div className="br-paper" id="ticket" ref={paper}>
          <h3>{name}</h3>
          <dl>
            <div><dt>Table for</dt><dd>{people}</dd></div>
            <div><dt>Day</dt><dd>{day ? `${day.label}, ${day.date}` : "Not chosen"}</dd></div>
            <div><dt>Time</dt><dd>{time !== null ? clock(time) : "Not chosen"}</dd></div>
            <div><dt>Where</dt><dd>{house.places[0].name}</dd></div>
          </dl>
          {chosen && (
            <div className="br-paper-board">
              <p><b>Sharing board for {chosen.people}</b><b>${chosen.price}</b></p>
              <ul>{[...meats, ...sauces, ...sides].map((x) => <li key={x}>{x}</li>)}</ul>
              {meats.length === 0 && <p>Pick {board!.pick} meats</p>}
            </div>
          )}
          <button type="button" className="br-btn" disabled={!ready} onClick={send}>{!ready ? "Pick a day and time" : copied === "yes" ? "Request copied" : live ? "Copy and open the chat" : "Copy my request"}</button>
          {copied === "no" && <textarea readOnly rows={6} value={text} aria-label="Your request" onFocus={(e) => e.currentTarget.select()} />}
          <p className="br-small">{live ? `Paste it in the Kiosk chat. ${name} confirms your table there.` : "Once the page is live, customers send this in the Kiosk chat and the team confirms the table."}</p>
          {house.bookUrl && <a className="br-small" href={house.bookUrl} target="_blank" rel="noopener noreferrer">Or use the restaurant&rsquo;s own booking page</a>}
        </div>
      </div>

      {!barHidden && (
        <a href={ready ? "#ticket" : "#table"} className="br-bar"><span>{summary}</span><b>{ready ? "Review" : cta}</b></a>
      )}
    </section>
  );
}
