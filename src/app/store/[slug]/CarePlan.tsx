"use client";
// Pedido de orçamento com a agenda das visitas: o cliente marca o ritmo, vê quatro semanas e o recado se escreve sozinho. Sem preço.
import { useEffect, useRef, useState } from "react";
import { rhythmText, rhythmWeeks, WEEK, type CareService, type CareTeam } from "@/lib/careTeams";

const OTHER = "Somewhere else";
type Service = Pick<CareService, "id" | "name" | "ad" | "rhythms">;

export function CarePlan({ services, areas, offer, name, chat, live, whatsapp }: Pick<CareTeam, "areas" | "offer"> & { services: Service[]; name: string; chat: string; live: boolean; whatsapp?: string }) {
  const [id, setId] = useState(services[0].id);
  const [rid, setRid] = useState(services[0].rhythms[0].id);
  const [days, setDays] = useState(services[0].rhythms[0].start);
  const [suburb, setSuburb] = useState("");
  const [other, setOther] = useState("");
  const [notes, setNotes] = useState("");
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const [float, setFloat] = useState(false);
  const root = useRef<HTMLElement>(null);
  const service = services.find((s) => s.id === id)!;
  const rhythm = service.rhythms.find((r) => r.id === rid)!;

  const pickService = (s: Service) => { setId(s.id); setRid(s.rhythms[0].id); setDays(s.rhythms[0].start); };
  useEffect(() => setCopied(""), [id, rid, days, suburb, other, notes]);
  // Links de outras seções: data-service escolhe o serviço; data-suburb, o bairro.
  useEffect(() => {
    const on = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.<HTMLElement>("[data-service], [data-suburb]");
      const s = services.find((x) => x.id === a?.dataset.service);
      if (s) pickService(s);
      if (a?.dataset.suburb) setSuburb(a.dataset.suburb);
    };
    document.addEventListener("click", on);
    return () => document.removeEventListener("click", on);
  }, [services]);
  // No celular o botão acompanha a página, menos onde já há um na tela.
  useEffect(() => {
    const seen = new Map<Element, boolean>();
    const io = new IntersectionObserver((es) => { es.forEach((e) => seen.set(e.target, e.isIntersecting)); setFloat(![...seen.values()].some(Boolean)); });
    [root.current!, ...document.querySelectorAll(".at-hero-text, .at-end")].forEach((x) => io.observe(x));
    return () => io.disconnect();
  }, []);

  const tap = (d: number) => setDays(rhythm.days === "one" ? [d] : days.includes(d) ? days.filter((x) => x !== d) : [...days, d].sort());
  const weeks = rhythmWeeks(rhythm);
  const visits = weeks.length * days.length;
  const where = suburb === OTHER ? other.trim() : suburb;
  const when = rhythmText(rhythm, days);
  const rows: [string, string][] = [["Service", service.ad], ["Visits", when], ["Suburb", where || "not chosen yet"], ...(notes.trim() ? [["Notes", notes.trim()] as [string, string]] : [])];
  const text = [`Hi ${name}, I'd like a quote.`, ...rows.map(([k, v]) => `${k}: ${v}`), ...(offer ? ["Please check if the first service offer applies."] : [])].join("\n");
  const copy = async (then?: () => void) => {
    try { await navigator.clipboard.writeText(text); setCopied("yes"); then?.(); } catch { setCopied("no"); }
  };

  return (
    <section id="quote" className="at-plan" ref={root}>
      <div className="at-in">
        <h2>Plan your cleaning, then ask for a quote</h2>
        <div className="at-plan-grid">
          <div className="at-form">
            <fieldset>
              <legend>What needs cleaning?</legend>
              <div className="at-seg">{services.map((s) => <button key={s.id} type="button" aria-pressed={s.id === id} onClick={() => pickService(s)}>{s.name}</button>)}</div>
            </fieldset>
            <fieldset>
              <legend>How often?</legend>
              <div className="at-chips">{service.rhythms.map((r) => <button key={r.id} type="button" aria-pressed={r.id === rid} onClick={() => { setRid(r.id); setDays(r.start); }}>{r.name}</button>)}</div>
            </fieldset>
            <fieldset className="at-cal">
              <legend>{rhythm.days === "one" ? "Which day suits you?" : "Which days suit you?"}</legend>
              <div className="at-week">{WEEK.map((d, i) => <button key={d} type="button" aria-label={d} aria-pressed={days.includes(i)} onClick={() => tap(i)}>{d.slice(0, 3)}</button>)}</div>
              <div className="at-weeks" aria-hidden="true">
                {[0, 1, 2, 3].map((w) => <div key={w}>{WEEK.map((d, i) => <span key={d} className={weeks.includes(w) && days.includes(i) ? "on" : undefined} onClick={() => tap(i)} />)}</div>)}
              </div>
              <p role="status">{visits === 0 ? "Pick at least one day, or leave it open and agree it later." : `${visits} ${visits === 1 ? "visit" : "visits"} in four weeks. ${name.split(" ")[0]} confirms the days with you.`}</p>
            </fieldset>
            <div className="at-fields">
              <label>Suburb
                <select value={suburb} onChange={(e) => setSuburb(e.target.value)}>
                  <option value="">Choose a suburb</option>
                  {areas.map((a) => <optgroup key={a.name} label={a.name}>{a.suburbs.map((s) => <option key={s}>{s}</option>)}</optgroup>)}
                  <option>{OTHER}</option>
                </select>
              </label>
              {suburb === OTHER && <label>Which suburb?<input type="text" maxLength={60} value={other} onChange={(e) => setOther(e.target.value)} /></label>}
              <label className="wide">Anything we should know?<textarea rows={2} maxLength={400} value={notes} placeholder="Size of the place, pets, access" onChange={(e) => setNotes(e.target.value)} /></label>
            </div>
          </div>
          <div className="at-msg">
            <h3>Your request</h3>
            <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            {offer && <p className="at-offer">{offer}</p>}
            <button type="button" className="at-btn" onClick={() => copy(live ? () => { location.href = chat; } : undefined)}>{copied === "yes" ? "Request copied" : live ? "Copy and open the chat" : "Copy my request"}</button>
            {whatsapp && <a className="at-link" href={whatsapp} target="_blank" rel="noopener noreferrer" onClick={() => { void copy(); }}>Copy and open WhatsApp</a>}
            {copied === "no" && <textarea readOnly rows={6} value={text} aria-label="Your request" onFocus={(e) => e.currentTarget.select()} />}
            <p className="at-hint" role="status">{copied === "yes" ? "Now paste it in the conversation." : copied === "no" ? "Copy the text above and paste it in the conversation." : "The button copies this request, so you only have to paste it in the conversation."}</p>
          </div>
        </div>
      </div>
      {float && <a className="at-btn at-float" href="#quote">Ask for a quote</a>}
    </section>
  );
}
