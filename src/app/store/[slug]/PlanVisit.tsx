"use client";
// Monte a visita: estúdio, serviços, dia e hora. A página soma preço e tempo, aplica os combinados e escreve o pedido para o chat do Kiosk.
// É um pedido: quem confirma o horário é o estúdio.
import { useEffect, useMemo, useRef, useState } from "react";
import { addDays, dayDate, dayName, hour, howLong, priceVisit, TAN, tanId, today, visitDays, type Salon, type SalonItem } from "@/lib/salons";

type Data = Pick<Salon, "studios" | "open" | "closed" | "menus" | "growth"> & { tan: Pick<Salon["tan"], "studio" | "packs"> };
const money = (n: number) => `$${n.toLocaleString("en-NZ")}`;

export function PlanVisit({ salon, name, chat, live, start }: { salon: Data; name: string; chat: string; live: boolean; start?: string }) {
  const [studioId, setStudio] = useState(salon.studios[0].id);
  const [tab, setTab] = useState(start === TAN || salon.menus.some((m) => m.id === start) ? start! : salon.menus[0].id);
  const [group, setGroup] = useState(0);
  const [picks, setPicks] = useState<string[]>([]);
  const [last, setLast] = useState("");
  const [lastDay, setLastDay] = useState("");
  const [now, setNow] = useState("");           // as datas dependem do relógio: só no navegador
  const [day, setDay] = useState("");
  const [time, setTime] = useState<number | null>(null);
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const [note, setNote] = useState("");
  const [bar, setBar] = useState(false);
  const ticket = useRef<HTMLDivElement>(null), root = useRef<HTMLElement>(null);
  useEffect(() => setNow(today()), []);

  const studio = salon.studios.find((s) => s.id === studioId)!;
  const menu = salon.menus.find((m) => m.id === tab);
  const tans = useMemo<SalonItem[]>(() => salon.tan.packs.map((p) => ({
    id: tanId(p.count), name: p.count === 1 ? "Full body spray tan" : `${p.count} spray tans`, price: p.price, min: 30, only: salon.tan.studio,
    text: p.count === 1 ? "Develops in one to six hours." : "Paid together, used one at a time. This visit is the first.", covers: salon.tan.packs.map((x) => tanId(x.count)).filter((x) => x !== tanId(p.count)),
  })), [salon.tan]);
  const all = useMemo(() => {
    const at = (x: SalonItem) => ({ ...x, price: x.priceAt?.[studioId] ?? x.price });
    return new Map([...salon.menus.flatMap((m) => m.groups.flatMap((g) => g.items)), ...tans].map((x) => [x.id, at(x)]));
  }, [salon.menus, tans, studioId]);

  const chosen = picks.flatMap((id) => all.get(id) ?? []);
  const waxes = chosen.filter((x) => !x.id.startsWith(TAN)), tan = chosen.find((x) => x.id.startsWith(TAN));
  const visit = priceVisit(chosen, salon.menus.flatMap((m) => m.sets));
  const saved = visit.full - visit.total;
  const two = waxes.length > 0 && !!tan;

  const rule = salon.growth.find((g) => g.id === last);
  const ready = waxes.length > 0 && rule && rule.days > 0 && lastDay ? addDays(lastDay, rule.days) : "";
  const min = Math.max(two ? priceVisit(waxes, salon.menus.flatMap((m) => m.sets)).min : visit.min, 15);
  const days = useMemo(() => (now ? visitDays(salon, ready || now, min) : []), [salon, now, ready, min]);
  const slot = days.find((d) => d.day === day);
  const okTime = slot && time !== null && slot.times.includes(time) ? time : null;
  const done = chosen.length > 0 && !!slot && okTime !== null;

  const goStudio = (id: string) => {
    const gone = chosen.filter((x) => x.only && x.only !== id);
    setStudio(id);
    if (gone.length) {
      setPicks((p) => p.filter((x) => !gone.some((g) => g.id === x)));
      setNote(`${gone.map((g) => g.name).join(" and ")}: only at ${salon.studios.find((s) => s.id === gone[0].only)!.name}, so we took it off.`);
    } else setNote("");
  };
  const add = (ids: string[]) => {
    setNote("");
    const list = ids.flatMap((id) => all.get(id) ?? []);
    const only = list.find((x) => x.only)?.only;
    const men = (id: string) => id.startsWith("m-");
    if (only && only !== studioId) { setStudio(only); setNote(`Only at ${salon.studios.find((s) => s.id === only)!.name}, so we changed your studio.`); }
    setPicks((p) => [...p.filter((id) => !ids.includes(id) && !list.some((x) => x.covers?.includes(id)) && (id.startsWith(TAN) || list.every((x) => x.id.startsWith(TAN) || men(x.id) === men(id))) && !(only && all.get(id)?.only && all.get(id)!.only !== only)), ...ids]);
  };
  const toggle = (id: string) => (picks.includes(id) ? setPicks((p) => p.filter((x) => x !== id)) : add([id]));

  // Botões da página: data-pick="brazilian" (ou tan10) escolhe o serviço; data-tab="women:1" abre uma área; data-studio="ponsonby" escolhe o endereço.
  const act = useRef({ add, goStudio, setTab, setGroup });
  act.current = { add, goStudio, setTab, setGroup };
  useEffect(() => {
    const click = (e: MouseEvent) => {
      const el = (e.target as Element).closest?.("[data-pick],[data-tab],[data-studio]") as HTMLElement | null;
      if (el?.dataset.pick) { act.current.add([el.dataset.pick]); if (el.dataset.pick.startsWith(TAN)) act.current.setTab(TAN); }
      if (el?.dataset.tab) { const [m, g] = el.dataset.tab.split(":"); act.current.setTab(m); act.current.setGroup(Number(g ?? 0)); }
      if (el?.dataset.studio) act.current.goStudio(el.dataset.studio);
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, []);

  // No celular, uma barra acompanha a escolha enquanto a seção está na tela e o resumo ainda não.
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
    `Studio: ${studio.name}`,
    ...visit.lines.map((l) => `- ${l.name}, ${money(l.price)}`),
    `Total ${money(visit.total)}, about ${howLong(visit.min)}`,
    slot && okTime !== null ? `When: ${dayName(slot.day, "long")} ${dayDate(slot.day)}, ${hour(okTime)}` : "",
    waxes.length && rule ? `Last time: ${rule.id === "long" ? "a while ago" : `${rule.id}${lastDay ? ` on ${dayDate(lastDay)}` : ""}`}` : "",
    two ? "I'd like the wax first and the tan at least 24 hours later." : "",
    "Is that time free?",
  ].filter(Boolean).join("\n");
  useEffect(() => setCopied(""), [text]);
  const send = async () => {
    try { await navigator.clipboard.writeText(text); setCopied("yes"); if (live) location.assign(chat); } catch { setCopied("no"); }
  };

  const row = (x: SalonItem) => {
    const on = picks.includes(x.id);
    return (
      <li key={x.id}>
        <button type="button" className="vl-row" aria-pressed={on} onClick={() => toggle(x.id)}>
          <span><b>{x.name}</b>{x.text && <small>{x.text}</small>}{x.only && !x.id.startsWith(TAN) && <small>Only at {salon.studios.find((s) => s.id === x.only)!.name}.</small>}</span>
          <small className="vl-min">{x.min} min</small>
          <i aria-hidden="true" />
        </button>
      </li>
    );
  };
  const groups = menu ? [...menu.groups.map((g) => g.name), "Sets"] : [];
  const isSets = !!menu && group === menu.groups.length;

  return (
    <section id="book" className="vl-plan" ref={root} aria-labelledby="vl-plan-h">
      <h2 id="vl-plan-h">Plan your visit</h2>
      <div className="vl-plan-in">
        <div className="vl-choose">
          <div className="vl-seg" role="group" aria-label="Studio">
            {salon.studios.map((s) => <button key={s.id} type="button" aria-pressed={s.id === studioId} onClick={() => goStudio(s.id)}><b>{s.name}</b><small>{s.spot}</small></button>)}
          </div>
          <p className="vl-note" role="status">{note}</p>

          <div className="vl-tabs" role="group" aria-label="Services">
            {salon.menus.map((m) => <button key={m.id} type="button" aria-pressed={tab === m.id} onClick={() => { setTab(m.id); setGroup(0); }}>{m.label}</button>)}
            <button type="button" aria-pressed={tab === TAN} onClick={() => setTab(TAN)}>Spray tan</button>
          </div>
          {menu && (
            <div className="vl-groups" role="group" aria-label="Area">
              {groups.map((g, k) => <button key={g} type="button" aria-pressed={k === group} onClick={() => setGroup(k)}>{g}</button>)}
            </div>
          )}
          <ul className="vl-list">
            {!menu && tans.map(row)}
            {menu && !isSets && menu.groups[group].items.map(row)}
            {menu && isSets && menu.sets.map((s) => {
              const parts = s.parts.map((alt) => alt.find((id) => picks.includes(id)) ?? alt[0]);
              const on = s.parts.every((alt) => alt.some((id) => picks.includes(id)));
              return (
                <li key={s.id}>
                  <button type="button" className="vl-row" aria-pressed={on} onClick={() => (on ? setPicks((p) => p.filter((id) => !parts.includes(id))) : add(parts))}>
                    <span><b>{s.name}</b><small>{parts.map((id) => all.get(id)!.name).join(", ")}.</small></span>
                    <small className="vl-min">{s.min} min</small>
                    <i aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
          {menu?.note && <p className="vl-small">{menu.note}</p>}

          <div className="vl-when" id="when">
            {waxes.length > 0 && (
              <fieldset className="vl-growth">
                <legend>When did you last remove the hair?</legend>
                <div>{salon.growth.map((g) => <button key={g.id} type="button" aria-pressed={last === g.id} onClick={() => setLast(last === g.id ? "" : g.id)}>{g.label}</button>)}</div>
                {rule && rule.days > 0 && <label>On which day? <input type="date" value={lastDay} max={now} onChange={(e) => setLastDay(e.target.value)} /></label>}
                {ready && <p className="vl-ready" role="status">{ready > now ? <>Your hair should be long enough from <b>{dayName(ready, "long")} {dayDate(ready)}</b>. The days below start there.</> : "Your hair should be long enough now."}</p>}
              </fieldset>
            )}
            <h3>Pick a day</h3>
            <div className="vl-days" role="group" aria-label="Day">
              {days.map((d) => <button key={d.day} type="button" aria-pressed={d.day === day} onClick={() => setDay(d.day)}><small>{d.day === now ? "Today" : dayName(d.day)}</small><b>{dayDate(d.day)}</b></button>)}
            </div>
            {slot ? (
              <div className="vl-times">
                {([["Morning", 0, 720], ["Afternoon", 720, 1020], ["Evening", 1020, 1440]] as const).map(([label, a, b]) => {
                  const list = slot.times.filter((t) => t >= a && t < b);
                  return list.length > 0 && <div key={label} role="group" aria-label={label}><span>{label}</span><p>{list.map((t) => <button key={t} type="button" aria-pressed={t === okTime} onClick={() => setTime(t)}>{hour(t)}</button>)}</p></div>;
                })}
              </div>
            ) : <p className="vl-small">Choose a day to see the opening times.</p>}
          </div>
        </div>

        <div className="vl-ticket" id="ticket" ref={ticket}>
          <h3>Your visit</h3>
          <p>{studio.spot.includes(studio.name) ? studio.spot : `${studio.spot}, ${studio.name}`}</p>
          {chosen.length === 0 ? <p className="vl-empty">Tap a service to add it. The price and time add up here.</p> : (
            <ul>{visit.lines.map((l) => <li key={l.name}><span>{l.name}</span><b>{money(l.price)}</b></li>)}</ul>
          )}
          {saved > 0 && <p className="vl-save">Booked as a set, you save {money(saved)}.</p>}
          {two && <p className="vl-tip">Wax at least 24 hours before a tan, so these are two visits. The day you pick is for the wax.</p>}
          <dl>
            <div><dt>When</dt><dd>{slot ? `${dayName(slot.day)} ${dayDate(slot.day)}${okTime !== null ? `, ${hour(okTime)}` : ""}` : "Not chosen yet"}</dd></div>
            {chosen.length > 0 && <div><dt>How long</dt><dd>About {howLong(visit.min)}</dd></div>}
            {chosen.length > 0 && <div className="vl-total"><dt>Total</dt><dd>{money(visit.total)}</dd></div>}
          </dl>
          <button type="button" className="vl-btn" disabled={!done} onClick={send}>
            {chosen.length === 0 ? "Add a service" : !done ? "Pick a day and time" : copied === "yes" ? "Request copied" : live ? "Copy and open the chat" : "Copy my request"}
          </button>
          {copied === "no" && <textarea readOnly rows={7} value={text} aria-label="Your request" onFocus={(e) => e.currentTarget.select()} />}
          <p className="vl-small">{live ? "Paste it in the Kiosk chat. The studio confirms if the time is free." : "Once the page is live, clients send this in the Kiosk chat and the studio confirms the time."}</p>
          <a className="vl-link" href={studio.book} target="_blank" rel="noopener noreferrer">See free times on the {studio.name} calendar</a>
        </div>
      </div>
      {bar && chosen.length > 0 && <a className="vl-bar" href={done ? "#ticket" : "#when"}><span><b>{money(visit.total)}</b> {chosen.length} {chosen.length === 1 ? "service" : "services"}, {howLong(visit.min)}</span><strong>{done ? "Review" : "Pick a day"}</strong></a>}
    </section>
  );
}
