"use client";
// A noite no rodízio (tema "rodizio"): a ficha verde e vermelha da mesa, a caipirinha montada e o pedido de mesa.
// O que o cliente escolhe na ficha e no copo entra no pedido, que segue para o chat do Kiosk. É um pedido: quem confirma é o restaurante.
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { House, Rodizio, Mixer } from "@/lib/storefronts";
import { clock, openDays } from "@/lib/shifts";
import { framing } from "@/lib/productLines";

type Night = { drink: string; setDrink: (v: string) => void; loved: string[]; love: (v: string) => void };
const Ctx = createContext<Night>({ drink: "", setDrink: () => {}, loved: [], love: () => {} });

export function Evening({ children }: { children: ReactNode }) {
  const [drink, setDrink] = useState("");
  const [loved, setLoved] = useState<string[]>([]);
  const love = (v: string) => setLoved((l) => (l.includes(v) ? l.filter((x) => x !== v) : [...l, v]));
  return <Ctx.Provider value={{ drink, setDrink, loved, love }}>{children}</Ctx.Provider>;
}

const EVERY = 4200;

/** A ficha da mesa: verde, os espetos continuam vindo; vermelha, a mesa descansa com os acompanhamentos. */
export function Token({ r }: { r: Rodizio }) {
  const { loved, love } = useContext(Ctx);
  const [at, setAt] = useState(0);
  const [green, setGreen] = useState(true);
  const [seen, setSeen] = useState(false);
  const [auto, setAuto] = useState(false); // sem troca automática para quem pede menos movimento, ou depois de escolher um corte
  const box = useRef<HTMLDivElement>(null);
  const cut = r.cuts[at];
  const groups = [...new Set(r.cuts.map((c) => c.group))];

  useEffect(() => {
    setAuto(!matchMedia("(prefers-reduced-motion: reduce)").matches);
    const o = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.25 });
    if (box.current) o.observe(box.current);
    return () => o.disconnect();
  }, []);
  useEffect(() => {
    if (!green || !seen || !auto) return;
    const t = setTimeout(() => setAt((v) => (v + 1) % r.cuts.length), EVERY);
    return () => clearTimeout(t);
  }, [green, seen, auto, at, r.cuts.length]);

  const flip = () => { setGreen(!green); if (!green) { setAuto(!matchMedia("(prefers-reduced-motion: reduce)").matches); setAt((at + 1) % r.cuts.length); } };
  const f = framing(cut.img);
  return (
    <div className={`rz-table${green ? "" : " red"}`} ref={box}>
      <div className="rz-stage">
        <figure className="rz-cut">
          <img key={f.url} src={f.url} alt="" style={f.pos ? { objectPosition: f.pos } : undefined} />
        </figure>
        <div className="rz-now" aria-live={auto ? "off" : "polite"}>
          {green ? (
            <div key={cut.name}>
              <h3>{cut.name}</h3>
              {cut.say && <em>Say it: {cut.say}</em>}
              <p>{cut.text}</p>
              <button type="button" className="rz-love" aria-pressed={loved.includes(cut.name)} onClick={() => { setAuto(false); love(cut.name); }}>{loved.includes(cut.name) ? "On your list" : "I want this one"}</button>
            </div>
          ) : (
            <div key="rest">
              <h3>Take a breather</h3>
              <p>The skewers wait. The sides keep coming: {r.sides.join(", ").toLowerCase().replace("brazilian", "Brazilian")}.</p>
              <p>Sauces: {r.sauces.join(", ").toLowerCase().replace("bbq", "BBQ")}.</p>
            </div>
          )}
        </div>
        <button type="button" className="rz-token" aria-pressed={green} aria-label={green ? "The token is green. Turn it to red to take a break" : "The token is red. Turn it to green for more meat"} onClick={flip}>
          <span><i>More<br />meat</i><i>Take a<br />break</i></span>
        </button>
      </div>
      <div className="rz-cuts">
        {groups.map((g) => (
          <div key={g}>
            <h3>{g}</h3>
            <ul>
              {r.cuts.map((c, i) => c.group === g && (
                <li key={c.name}><button type="button" aria-current={green && i === at} className={loved.includes(c.name) ? "loved" : undefined} onClick={() => { setAuto(false); setGreen(true); setAt(i); }}>{c.name}</button></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Caipirinha: a bebida e a fruta mudam o copo. */
export function CaipirinhaMixer({ m }: { m: Mixer }) {
  const { drink, setDrink } = useContext(Ctx);
  const [base, setBase] = useState(m.bases[0].name);
  const [fruit, setFruit] = useState(m.fruits[0].name);
  const b = m.bases.find((x) => x.name === base)!, f = m.fruits.find((x) => x.name === fruit)!;
  const name = `${f.name} caipirinha with ${b.name.toLowerCase()}`;
  const mine = drink === name;
  return (
    <div className="rz-mixer">
      <div className="rz-glass" role="img" aria-label={`${f.name} caipirinha at the bar`}>
        {m.fruits.map((x) => <i key={x.name} className={x.name === fruit ? "on" : undefined} style={{ backgroundImage: `url("${x.img}")`, backgroundSize: `${x.zoom}% auto`, backgroundPosition: x.pos }} />)}
      </div>
      <div className="rz-mix">
        <h2>{m.title}</h2>
        <p>{m.text}</p>
        <div role="group" aria-label="Spirit" className="rz-opts"><b>Spirit</b><div>{m.bases.map((x) => <button key={x.name} type="button" aria-pressed={x.name === base} onClick={() => setBase(x.name)}>{x.name}</button>)}</div></div>
        <div role="group" aria-label="Fruit" className="rz-opts"><b>Fruit</b><div>{m.fruits.map((x) => <button key={x.name} type="button" aria-pressed={x.name === fruit} onClick={() => setFruit(x.name)}><i style={{ background: x.color }} />{x.name}</button>)}</div></div>
        <p className="rz-order-drink" aria-live="polite">{b.text}</p>
        <button type="button" className="rz-btn-line" aria-pressed={mine} onClick={() => setDrink(mine ? "" : name)}>{mine ? "Added to your table" : "Add it to my table"}</button>
      </div>
    </div>
  );
}

/** Fagulhas subindo na capa. Paradas para quem pede menos movimento e quando a capa sai da tela. */
export function Sparks() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current, g = c?.getContext("2d");
    if (!c || !g || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let w = 0, h = 0, id = 0, on = false;
    const size = () => { w = c.width = c.offsetWidth; h = c.height = c.offsetHeight; };
    size();
    const born = (low: boolean) => ({ x: Math.random() * w, y: low ? h + 10 : Math.random() * h, v: 0.5 + Math.random() * 1.5, r: 0.7 + Math.random() * 1.7, p: Math.random() * 6.3 });
    const list = Array.from({ length: Math.min(70, Math.round(w / 14)) }, () => born(false));
    const draw = () => {
      g.clearRect(0, 0, w, h);
      list.forEach((s, i) => {
        s.y -= s.v; s.p += 0.03; s.x += Math.sin(s.p) * 0.5;
        if (s.y < -10) list[i] = born(true);
        g.globalAlpha = Math.max(0, Math.min(1, s.y / h)) * (0.55 + Math.sin(s.p * 3) * 0.35);
        g.fillStyle = s.r > 1.6 ? "#ffd08a" : "#ff8a3c";
        g.beginPath(); g.arc(s.x, s.y, s.r, 0, 6.3); g.fill();
      });
      if (on) id = requestAnimationFrame(draw);
    };
    const o = new IntersectionObserver(([e]) => { cancelAnimationFrame(id); on = e.isIntersecting; if (on) draw(); });
    o.observe(c);
    addEventListener("resize", size);
    return () => { on = false; cancelAnimationFrame(id); o.disconnect(); removeEventListener("resize", size); };
  }, []);
  return <canvas ref={ref} className="rz-sparks" aria-hidden="true" />;
}

const MAX = 20;

export function TableRequest({ house, r, name, chat, live, cta }: { house: House; r: Rodizio; name: string; chat: string; live: boolean; cta: string }) {
  const { drink, setDrink, loved, love } = useContext(Ctx);
  // As datas dependem do relógio: só aparecem no navegador, para o HTML do servidor não divergir.
  const [days, setDays] = useState<ReturnType<typeof openDays>>([]);
  useEffect(() => setDays(openDays(house.shifts, 9).map((d) => ({ ...d, times: d.times.filter((t) => t <= r.lastTable) })).filter((d) => d.times.length > 0).slice(0, 8)), [house.shifts, r.lastTable]);
  const [people, setPeople] = useState(2);
  const [plan, setPlan] = useState(r.plans[0].name);
  const [dayKey, setDayKey] = useState("");
  const [time, setTime] = useState<number | null>(null);
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const [bar, setBar] = useState(false);
  const box = useRef<HTMLElement>(null);
  const day = days.find((d) => d.key === dayKey);
  const ready = !!day && time !== null;

  const text = useMemo(() => [
    `Hi ${name}! I'd like to book a table.`,
    `${people} ${people === 1 ? "person" : "people"}${day ? `, ${day.date}` : ""}${time !== null ? ` at ${clock(time)}` : ""}.`,
    `${plan}.`,
    ...(drink ? [`To drink: ${drink}.`] : []),
    ...(loved.length ? [`We are looking forward to: ${loved.join(", ")}.`] : []),
    "Can you confirm, please?",
  ].join("\n"), [name, people, day, time, plan, drink, loved]);
  useEffect(() => setCopied(""), [text]);

  // Barra do celular: aparece depois da capa e some quando o pedido está na tela.
  useEffect(() => {
    const seen = new Set<Element>(), els = [box.current, document.querySelector(".rz-hero")].filter((x): x is HTMLElement => !!x);
    const o = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); setBar(seen.size === 0); }, { threshold: 0.05 });
    els.forEach((el) => o.observe(el));
    return () => o.disconnect();
  }, []);

  const send = async () => {
    try { await navigator.clipboard.writeText(text); setCopied("yes"); if (live) location.assign(chat); } catch { setCopied("no"); }
  };
  const times = day ? [["Lunch", day.times.filter((t) => t < 960)], ["Dinner", day.times.filter((t) => t >= 960)]] as [string, number[]][] : [];

  return (
    <section id="table" className="rz-book" ref={box}>
      <div className="rz-ask">
        <h2>Save your table</h2>
        <div className="rz-people">
          <b id="rz-people">How many people?</b>
          <div role="group" aria-labelledby="rz-people">
            <button type="button" aria-label="One less" disabled={people <= 1} onClick={() => setPeople(people - 1)}>−</button>
            <output>{people}</output>
            <button type="button" aria-label="One more" disabled={people >= MAX} onClick={() => setPeople(people + 1)}>+</button>
          </div>
        </div>
        {people >= MAX && <p className="rz-hint">More than {MAX}? See <a href="#groups">groups and functions</a>.</p>}
        <div className="rz-days" role="group" aria-label="Day">
          {days.map((d) => (
            <button key={d.key} type="button" aria-pressed={d.key === dayKey} onClick={() => { setDayKey(d.key); if (time !== null && !d.times.includes(time)) setTime(null); }}><b>{d.label}</b><small>{d.date}</small></button>
          ))}
        </div>
        {/-(12-2[4-9]|12-3[01]|01-0[1-4])$/.test(dayKey) && <p className="rz-hint">Holiday hours can be different. The team will confirm.</p>}
        {day ? times.map(([label, list]) => list.length > 0 && (
          <div key={label} className="rz-times" role="group" aria-label={`${label} time`}><b>{label}</b><div>{list.map((t) => <button key={t} type="button" aria-pressed={t === time} onClick={() => setTime(t)}>{clock(t)}</button>)}</div></div>
        )) : <p className="rz-hint">Choose a day to see the times.</p>}
        <div className="rz-plans" role="group" aria-label="What would you like?">
          {r.plans.map((p) => <button key={p.name} type="button" aria-pressed={p.name === plan} onClick={() => setPlan(p.name)}><b>{p.name}</b><small>{p.text}</small></button>)}
        </div>
      </div>
      <div className="rz-ticket">
        <h3>Your night</h3>
        <dl>
          <div><dt>Table for</dt><dd>{people}</dd></div>
          <div><dt>When</dt><dd>{day ? `${day.label}, ${day.date}` : "Choose a day"}{time !== null && `, ${clock(time)}`}</dd></div>
          <div><dt>Eating</dt><dd>{plan}</dd></div>
          {drink && <div><dt>Drinking</dt><dd>{drink} <button type="button" onClick={() => setDrink("")} aria-label={`Remove ${drink}`}>Remove</button></dd></div>}
          {loved.length > 0 && <div><dt>Wanting</dt><dd>{loved.map((x) => <button key={x} type="button" onClick={() => love(x)} aria-label={`Remove ${x}`}>{x} ×</button>)}</dd></div>}
        </dl>
        <button type="button" className="rz-btn" disabled={!ready} onClick={send}>{!ready ? "Pick a day and time" : copied === "yes" ? "Request copied" : live ? "Copy and open the chat" : "Copy my request"}</button>
        {copied === "no" && <textarea readOnly rows={6} value={text} aria-label="Your request" onFocus={(e) => e.currentTarget.select()} />}
        <p className="rz-small">{live ? `Paste it in the Kiosk chat. ${name} confirms your table there.` : "Once the page is live, customers send this in the Kiosk chat and the team confirms the table."}</p>
        {house.bookUrl && <a href={house.bookUrl} target="_blank" rel="noopener noreferrer">Or book on the restaurant&rsquo;s own site</a>}
      </div>
      {bar && <a href="#table" className="rz-bar"><span>{ready ? `${people} ${people === 1 ? "person" : "people"}, ${day.label} ${clock(time!)}` : "Open 7 days in Queenstown"}</span><b>{ready ? "Review" : cta}</b></a>}
    </section>
  );
}
