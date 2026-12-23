"use client";
// Monte a visita: tratamentos com a duração escolhida, dia e hora. A página soma o preço e o tempo e escreve o pedido para o chat do Kiosk.
// É um pedido: quem confirma o horário é o salão. O preço só aparece depois da escolha (regra do Carlos: nenhum preço na primeira página).
import { useEffect, useMemo, useRef, useState } from "react";
import { dollars, optionName, spaItems, type Spa, type SpaItem } from "@/lib/spas";
import { dayDate, dayName, hour, howLong, visitDays } from "@/lib/visitTimes";

type Data = Pick<Spa, "menus" | "needs" | "open" | "closed" | "book">;
const SPARE = 15; // tempo reservado para cada tratamento sem duração no site

export function SpaPlan({ spa, name, chat, live }: { spa: Data; name: string; chat: string; live: boolean }) {
  const [tab, setTab] = useState(spa.menus[0].id);
  const [group, setGroup] = useState<string | null>(spa.menus[0].groups[0].name);
  const [picks, setPicks] = useState<{ id: string; opt: number }[]>([]);
  const [ready, setReady] = useState(false);   // as datas dependem do relógio: só no navegador
  const [day, setDay] = useState("");
  const [time, setTime] = useState<number | null>(null);
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const [bar, setBar] = useState(false);
  const root = useRef<HTMLDivElement>(null), ticket = useRef<HTMLDivElement>(null);
  useEffect(() => setReady(true), []);

  const all = useMemo(() => new Map(spaItems(spa).map((x) => [x.id, x])), [spa]);
  const menu = spa.menus.find((m) => m.id === tab)!;
  const lines = picks.map(({ id, opt }) => ({ item: all.get(id)!, opt: all.get(id)!.options[opt] }));
  const total = lines.reduce((n, l) => n + l.opt.price, 0);
  const known = lines.reduce((n, l) => n + (l.opt.min ?? 0), 0), unknown = lines.filter((l) => !l.opt.min).length;
  const length = known ? `About ${howLong(known)}${unknown ? ", or a little more" : ""}` : "The salon confirms";
  const min = Math.max(known + unknown * SPARE, 30);
  const days = useMemo(() => (ready ? visitDays(spa, min) : []), [spa, ready, min]);
  const slot = days.find((d) => d.day === day);
  const okTime = slot && time !== null && slot.times.includes(time) ? time : null;
  const done = lines.length > 0 && okTime !== null;

  const label = (x: SpaItem, opt: number) => (x.options.length > 1 || x.options[opt].min ? `${x.name}, ${optionName(x.options[opt])}` : x.name);
  const toggle = (id: string, opt: number) => setPicks((p) => (p.some((x) => x.id === id && x.opt === opt) ? p.filter((x) => x.id !== id) : p.some((x) => x.id === id) ? p.map((x) => (x.id === id ? { id, opt } : x)) : [...p, { id, opt }]));
  const has = (ids: string[]) => ids.every((id) => picks.some((p) => p.id === id));
  /** Põe os tratamentos na visita e abre a lista onde eles estão. */
  const add = (ids: string[]) => {
    setPicks((p) => [...p, ...ids.filter((id) => all.has(id) && !p.some((x) => x.id === id)).map((id) => ({ id, opt: 0 }))]);
    for (const m of spa.menus) for (const g of m.groups) if (g.items.some((x) => x.id === ids[0])) { setTab(m.id); setGroup(g.name); }
  };

  // Botões de outras partes da página: data-pick="honey" ou "momfacial,mommassage".
  const act = useRef(add);
  act.current = add;
  useEffect(() => {
    const click = (e: MouseEvent) => {
      const el = (e.target as Element).closest?.("[data-pick]") as HTMLElement | null;
      if (el?.dataset.pick) act.current(el.dataset.pick.split(","));
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, []);

  // No celular, uma barra acompanha a escolha enquanto o resumo não está na tela.
  useEffect(() => {
    const seen = new Set<Element>();
    const o = new IntersectionObserver((l) => {
      for (const e of l) if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target);
      setBar(seen.has(root.current!) && !seen.has(ticket.current!));
    });
    for (const el of [root.current, ticket.current]) if (el) o.observe(el);
    return () => o.disconnect();
  }, []);

  const text = [
    `Hi ${name}! I'd like to book a visit.`,
    ...lines.map((l) => `- ${label(l.item, l.item.options.indexOf(l.opt))}, ${dollars(l.opt.price)}`),
    `Total ${dollars(total)}`,
    slot && okTime !== null ? `When: ${dayName(slot.day, "long")} ${dayDate(slot.day)}, ${hour(okTime)}` : "",
    "Is that time free?",
  ].filter(Boolean).join("\n");
  useEffect(() => setCopied(""), [text]);
  const send = async () => {
    try { await navigator.clipboard.writeText(text); setCopied("yes"); if (live) location.assign(chat); } catch { setCopied("no"); }
  };

  return (
    <div className="du-plan" ref={root}>
      <div className="du-panel">
        <div className="du-needs" role="group" aria-label="Start from what you need">
          <h3>Not sure? Start from what you need</h3>
          <div>{spa.needs.map((n) => <button key={n.label} type="button" aria-pressed={has(n.picks)} onClick={() => (has(n.picks) ? setPicks((p) => p.filter((x) => !n.picks.includes(x.id))) : add(n.picks))}>{n.label}</button>)}</div>
        </div>

        <div className="du-tabs" role="group" aria-label="Treatments">
          {spa.menus.map((m) => <button key={m.id} type="button" aria-pressed={m.id === tab} onClick={() => { setTab(m.id); setGroup(m.groups[0].name); }}>{m.label}</button>)}
        </div>
        {menu.note && <p className="du-note">{menu.note}</p>}
        {menu.groups.map((g) => {
          const open = group === g.name, count = g.items.filter((x) => picks.some((p) => p.id === x.id)).length;
          return (
            <div key={g.name} className="du-group">
              <button type="button" aria-expanded={open} onClick={() => setGroup(open ? null : g.name)}><span>{g.name}</span>{count > 0 && <em>{count} chosen</em>}<i aria-hidden="true" /></button>
              {open && (
                <ul>
                  {g.items.map((x) => (
                    <li key={x.id}>
                      <p><b>{x.name}</b>{x.text && <small>{x.text}</small>}</p>
                      <div>{x.options.map((o, k) => {
                        const on = picks.some((p) => p.id === x.id && p.opt === k);
                        return <button key={k} type="button" aria-pressed={on} aria-label={`${x.name}${optionName(o) ? `, ${optionName(o)}` : ""}`} onClick={() => toggle(x.id, k)}>{optionName(o) || (on ? "Added" : "Add")}</button>;
                      })}</div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}

        <div className="du-when" id="when">
          <h3>Pick a day</h3>
          <div className="du-days" role="group" aria-label="Day">
            {days.map((d) => <button key={d.day} type="button" aria-pressed={d.day === day} onClick={() => setDay(d.day)}><small>{d.today ? "Today" : dayName(d.day)}</small><b>{dayDate(d.day)}</b></button>)}
          </div>
          {slot ? <div className="du-times" role="group" aria-label="Time">{slot.times.map((x) => <button key={x} type="button" aria-pressed={x === okTime} onClick={() => setTime(x)}>{hour(x)}</button>)}</div> : <p className="du-note">Choose a day to see the times.</p>}
        </div>
      </div>

      <div className="du-ticket" id="ticket" ref={ticket}>
        <h3>Your visit</h3>
        {lines.length === 0 ? <p className="du-note">Choose a treatment and it shows up here, with the price and the time.</p> : (
          <ul>{lines.map((l) => <li key={l.item.id}><span>{l.item.name}{optionName(l.opt) && <small>{optionName(l.opt)}</small>}</span><b>{dollars(l.opt.price)}</b><button type="button" aria-label={`Remove ${l.item.name}`} onClick={() => setPicks((p) => p.filter((x) => x.id !== l.item.id))} /></li>)}</ul>
        )}
        <dl>
          <div><dt>When</dt><dd>{slot ? `${dayName(slot.day)} ${dayDate(slot.day)}${okTime !== null ? `, ${hour(okTime)}` : ""}` : "Not chosen yet"}</dd></div>
          {lines.length > 0 && <div><dt>How long</dt><dd>{length}</dd></div>}
          {lines.length > 0 && <div className="du-total"><dt>Total</dt><dd>{dollars(total)}</dd></div>}
        </dl>
        <button type="button" className="du-btn" disabled={!done} onClick={send}>
          {lines.length === 0 ? "Choose a treatment" : !done ? "Pick a day and time" : copied === "yes" ? "Request copied" : live ? "Copy and open the chat" : "Copy my request"}
        </button>
        {copied === "no" && <textarea readOnly rows={6} value={text} aria-label="Your request" onFocus={(e) => e.currentTarget.select()} />}
        <p className="du-note">{live ? "Paste it in the Kiosk chat. The salon confirms if the time is free." : "Once the page is live, clients send this in the Kiosk chat and the salon confirms the time."}</p>
        <a className="du-link" href={spa.book} target="_blank" rel="noopener noreferrer">Use the salon&rsquo;s own calendar</a>
      </div>
      {bar && lines.length > 0 && <a className="du-bar" href={done ? "#ticket" : "#when"}><span><b>{dollars(total)}</b> {lines.length} {lines.length === 1 ? "treatment" : "treatments"}</span><strong>{done ? "Review" : "Pick a day"}</strong></a>}
    </div>
  );
}
