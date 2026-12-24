"use client";
// O pedido nasce na própria foto do barco: cada toque numa etiqueta, marina ou serviço da casa entra no recado que vai para o chat do Kiosk.
// Sem preço: a empresa só trabalha com orçamento grátis.
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { BoatCare, BoatJob } from "@/lib/boats";
import { BoatChart } from "./BoatChart";

type Data = Pick<BoatCare, "services" | "outside" | "inside" | "work" | "marinas" | "homes" | "boatTypes" | "phone" | "tel">;

export function BoatDesk({ care, name, chat, live, children }: { care: Data; name: string; chat: string; live: boolean; children: ReactNode }) {
  const { outside, inside, work, marinas, homes } = care;
  const [picks, setPicks] = useState<string[]>([]);
  const [marina, setMarina] = useState("");
  const [type, setType] = useState("");
  const [size, setSize] = useState("");
  const [often, setOften] = useState("One clean");
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const [away, setAway] = useState(true); // a barra some quando o pedido está na tela
  const sheet = useRef<HTMLElement>(null);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setAway(!e.isIntersecting));
    if (sheet.current) o.observe(sheet.current);
    return () => o.disconnect();
  }, []);

  const toggle = (id: string) => setPicks((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const chosen = (jobs: BoatJob[]) => jobs.filter((j) => picks.includes(j.id));
  const groups = [{ t: "Outside", jobs: chosen(outside.jobs) }, { t: "Below deck", jobs: chosen(inside.jobs) }, { t: "Home or office", jobs: chosen(homes.jobs) }].filter((g) => g.jobs.length > 0);
  const boat = groups.some((g) => g.t !== "Home or office") || !!marina || !!type || !!size;
  const last = [...outside.jobs, ...inside.jobs, ...homes.jobs].find((j) => j.id === picks[picks.length - 1]);

  const text = [
    `Hi ${name}! I'd like a free quote.`,
    ...groups.map((g) => `${g.t}: ${g.jobs.map((j) => j.name.toLowerCase()).join(", ")}`),
    boat && (type || size) ? `Boat: ${[type.toLowerCase(), size && `${size} metres`].filter(Boolean).join(", ")}` : "",
    marina ? `Where: ${marina}` : "",
    `How often: ${often.toLowerCase()}`,
    note.trim(),
  ].filter(Boolean).join("\n");
  useEffect(() => setCopied(""), [text]);
  const send = async () => {
    try { await navigator.clipboard.writeText(text); setCopied("yes"); if (live) location.assign(chat); } catch { setCopied("no"); }
  };
  const tags = (jobs: BoatJob[]) => jobs.map((j) => (
    <button key={j.id} type="button" className="mr-tag" aria-pressed={picks.includes(j.id)} onClick={() => toggle(j.id)} style={j.x ? { left: `${j.x}%`, top: `${j.y}%` } : undefined}><i aria-hidden="true" />{j.name}</button>
  ));

  return (
    <>
      <section className="mr-hero">
        <div className="mr-stage" role="group" aria-label="Outside jobs">
          <img src={outside.photo.img} alt={outside.photo.alt} width={outside.photo.w} height={outside.photo.h} fetchPriority="high" />
          {tags(outside.jobs)}
        </div>
        <div className="mr-in">{children}</div>
      </section>

      <section id="services" className="mr-panel mr-services">
        <div><h2>{care.services.title}</h2><p>{care.services.text}</p></div>
        {[outside, inside].map((g) => (
          <div key={g.title}>
            <h3>{g.title}</h3>
            <ul className={g.jobs.length === 4 ? "mr-jobs mr-four" : "mr-jobs"}>
              {g.jobs.map((j) => (
                <li key={j.id}><button type="button" aria-pressed={picks.includes(j.id)} onClick={() => toggle(j.id)}>
                  {j.photo && <img src={j.photo.img} alt={j.photo.alt} width={j.photo.w} height={j.photo.h} loading="lazy" />}
                  <span><b>{j.name}</b><small>{j.text}</small></span><i aria-hidden="true" />
                </button></li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <div className="mr-work">{work.map((f) => <img key={f.img} src={f.img} alt={f.alt} width={f.w} height={f.h} loading="lazy" />)}</div>

      <section id="marinas" className="mr-panel">
        <div className="mr-marinas">
          <div>
            <h2>{marinas.title}</h2>
            <p>{marinas.text}</p>
            <div className="mr-list" role="group" aria-label="Marinas">
              {marinas.list.map((m) => <button key={m.name} type="button" aria-pressed={m.name === marina} onClick={() => setMarina(m.name === marina ? "" : m.name)}>{m.name}</button>)}
            </div>
          </div>
          <BoatChart list={marinas.list} value={marina} onPick={setMarina} />
        </div>
      </section>

      <section id="homes" className="mr-panel mr-homes">
        <div>
          <h2>{homes.title}</h2>
          <p>{homes.text}</p>
          <div className="mr-tags">{tags(homes.jobs)}</div>
        </div>
        <div className="mr-photo">{homes.photos.map((f) => <img key={f.img} src={f.img} alt={f.alt} width={f.w} height={f.h} loading="lazy" />)}</div>
      </section>

      <section id="quote" className="mr-panel mr-deep" ref={sheet}>
        <div className="mr-quote">
          <div>
            <h2>Your free quote</h2>
            <p>No obligation, and no hidden fees. Tell us a little about the job and send it over.</p>
            <fieldset><legend>What kind of boat?</legend><div className="mr-opts">{care.boatTypes.map((t) => <button key={t} type="button" aria-pressed={t === type} onClick={() => setType(t === type ? "" : t)}>{t}</button>)}</div></fieldset>
            <div className="mr-two">
              <label>Length in metres<input inputMode="decimal" maxLength={5} value={size} onChange={(e) => setSize(e.target.value.replace(/[^\d.,]/g, ""))} /></label>
              <label>Where is it?<select value={marina} onChange={(e) => setMarina(e.target.value)}><option value="">Somewhere else</option>{marinas.list.map((m) => <option key={m.name}>{m.name}</option>)}</select></label>
            </div>
            <fieldset><legend>How often?</legend><div className="mr-opts">{["One clean", "Maintenance plan"].map((t) => <button key={t} type="button" aria-pressed={t === often} onClick={() => setOften(t)}>{t}</button>)}</div></fieldset>
            <label>Anything else?<textarea rows={3} maxLength={400} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Berth number, the day you need it, access" /></label>
          </div>
          <div className="mr-sheet">
            <h3>Your request</h3>
            {groups.length === 0 ? <p>Nothing chosen yet. <a href="#top">Start with the boat</a> or <a href="#homes">with your home</a>.</p> : (
              <dl>{groups.map((g) => <div key={g.t}><dt>{g.t}</dt><dd><ul>{g.jobs.map((j) => <li key={j.id}>{j.name}<button type="button" aria-label={`Remove ${j.name}`} onClick={() => toggle(j.id)} /></li>)}</ul></dd></div>)}</dl>
            )}
            <dl className="mr-facts">
              {boat && <div><dt>Boat</dt><dd>{[type, size && `${size} m`].filter(Boolean).join(", ") || "Not said yet"}</dd></div>}
              {(boat || marina) && <div><dt>Where</dt><dd>{marina || "Somewhere else"}</dd></div>}
              <div><dt>How often</dt><dd>{often}</dd></div>
            </dl>
            <button type="button" className="mr-btn" disabled={groups.length === 0} onClick={send}>{groups.length === 0 ? "Choose a job first" : copied === "yes" ? "Request copied" : live ? "Copy and open the chat" : "Copy my request"}</button>
            {copied === "no" && <textarea readOnly rows={6} value={text} aria-label="Your request" onFocus={(e) => e.currentTarget.select()} />}
            <small>{live ? "Paste it in the Kiosk chat." : "Once this page is live, clients send it in the Kiosk chat."} Prefer to talk? <a href={`tel:${care.tel}`}>{care.phone}</a></small>
          </div>
        </div>
      </section>

      {away && picks.length > 0 && last && <a className="mr-bar" href="#quote"><span><b>{last.name}</b><small>{picks.length === 1 ? "1 job in your request" : `${picks.length} jobs in your request`}</small></span><strong>Get a quote</strong></a>}
      <p className="mr-sr" aria-live="polite">{picks.length > 0 ? `${picks.length} in your request` : ""}</p>
    </>
  );
}
