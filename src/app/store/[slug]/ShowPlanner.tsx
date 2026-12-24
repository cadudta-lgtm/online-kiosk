"use client";
// Monte o show: escolhe o show, o elenco, as cores e o dia. O programa ao lado se escreve sozinho e vira o pedido de orçamento.
// Preço e disponibilidade são sempre com o grupo: a página não promete nenhum dos dois.
import { useEffect, useRef, useState } from "react";
import { Check, Minus, Plus } from "@phosphor-icons/react";
import { HUES, longDate, nzToday, running, type Hue, type Troupe } from "@/lib/troupes";
import { Plumes } from "./Plumes";

export function ShowPlanner({ troupe, name, chat, live }: { troupe: Pick<Troupe, "shows" | "extras" | "costumes">; name: string; chat: string; live: boolean }) {
  const [id, setId] = useState(troupe.shows[1].id);
  const show = troupe.shows.find((s) => s.id === id)!;
  const [dancers, setDancers] = useState(show.dancers?.start ?? 1);
  const [length, setLength] = useState(show.start);
  const [hues, setHues] = useState<Hue[]>(["blue", "gold"]);
  const [extras, setExtras] = useState<string[]>([]);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("20:00");
  const [place, setPlace] = useState("");
  const [guests, setGuests] = useState("");
  const [today, setToday] = useState(""); // depende do relógio: só no navegador
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const [bar, setBar] = useState<"" | "review" | "quote">("");
  const root = useRef<HTMLElement>(null), bill = useRef<HTMLDivElement>(null);

  const pick = (next: string) => {
    const s = troupe.shows.find((x) => x.id === next);
    if (!s) return;
    setId(next);
    setLength(s.start);
    if (s.dancers) setDancers((n) => Math.min(s.dancers!.max, Math.max(s.dancers!.min, show.dancers && show.costumes ? n : s.dancers!.start)));
  };
  const toggleHue = (h: Hue) => setHues((l) => (l.includes(h) ? l.filter((x) => x !== h) : [...l, h]));

  useEffect(() => setToday(nzToday()), []);
  useEffect(() => setCopied(""), [id, dancers, length, hues, extras, date, time, place, guests]);
  // Botões de outras seções: data-show escolhe o show; data-hue acrescenta a cor.
  const act = useRef({ pick, show });
  act.current = { pick, show };
  useEffect(() => {
    const on = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.<HTMLElement>("[data-show], [data-hue]");
      if (!a) return;
      if (a.dataset.show) act.current.pick(a.dataset.show);
      const h = a.dataset.hue as Hue | undefined;
      if (h) { if (!act.current.show.costumes) act.current.pick("carnival"); setHues((l) => (l.includes(h) ? l : [...l, h])); }
    };
    document.addEventListener("click", on);
    return () => document.removeEventListener("click", on);
  }, []);
  // Botão sempre à mão: fora do montador leva até ele; dentro dele (celular), leva ao programa. Some onde já há um botão na tela.
  useEffect(() => {
    const seen = new Map<Element, boolean>(), others = [...document.querySelectorAll(".pd-hero, .pd-contact")];
    const io = new IntersectionObserver((es) => { es.forEach((e) => seen.set(e.target, e.isIntersecting)); setBar(others.some((x) => seen.get(x)) || seen.get(bill.current!) ? "" : seen.get(root.current!) ? "review" : "quote"); });
    [root.current!, bill.current!, ...others].forEach((x) => io.observe(x));
    return () => io.disconnect();
  }, []);

  const offered = troupe.extras.filter((x) => !show.includes.includes(x.name) && !(show.id === "latin" && x.id === "latin-dancers"));
  const added = offered.filter((x) => extras.includes(x.id)).map((x) => x.name);
  const colours = show.costumes ? troupe.costumes.filter((c) => hues.includes(c.hue)).map((c) => c.name.toLowerCase()) : [];
  const parts = running(show.parts, time, length);
  const cast = [show.dancers && (show.id === "latin" ? "A couple" : `${dancers} ${dancers === 1 ? "dancer" : "dancers"}`), ...show.includes, ...added].filter(Boolean) as string[];
  const text = [
    `Hi ${name}, I'd like a quote for a show.`,
    `Show: ${show.name}, ${length} minutes`,
    cast.length && `Cast: ${cast.join(", ")}`,
    colours.length && `Costume colours, if possible: ${colours.join(", ")}`,
    `When: ${date ? longDate(date) : "date not set yet"}${time ? `, starting ${parts[0].at}` : ""}`,
    place.trim() && `Where: ${place.trim()}`,
    guests && `Guests: about ${guests}`,
    "Are you free, and how much would it be?",
  ].filter(Boolean).join("\n");

  const send = async () => {
    try { await navigator.clipboard.writeText(text); setCopied("yes"); if (live) location.href = chat; }
    catch { setCopied("no"); }
  };

  return (
    <section id="plan" className="pd-plan" ref={root}>
      <div className="pd-in pd-plan-in">
        <div className="pd-form">
          <h2>Put your show together</h2>
          <p>Choose the show, the cast and the day. {name} reply with a price.</p>

          <fieldset>
            <legend>The show</legend>
            <div className="pd-shows">
              {troupe.shows.map((s) => (
                <label key={s.id}>
                  <input type="radio" name="pd-show" value={s.id} checked={s.id === id} onChange={() => pick(s.id)} />
                  <img src={s.img.img} alt="" width={s.img.w} height={s.img.h} loading="lazy" />
                  <span><b>{s.name}</b><small>{s.text}</small></span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>The cast</legend>
            {show.dancers && show.dancers.max > show.dancers.min && (
              <div className="pd-line">
                <span id="pd-dancers">Dancers</span>
                <div className="pd-step" role="group" aria-labelledby="pd-dancers">
                  <button type="button" aria-label="One dancer fewer" disabled={dancers <= show.dancers.min} onClick={() => setDancers(dancers - 1)}><Minus size={18} weight="bold" /></button>
                  <output aria-live="polite">{dancers}</output>
                  <button type="button" aria-label="One more dancer" disabled={dancers >= show.dancers.max} onClick={() => setDancers(dancers + 1)}><Plus size={18} weight="bold" /></button>
                </div>
              </div>
            )}
            {show.id === "latin" && <p className="pd-note">A couple leads the lesson and the performance.</p>}
            {!show.dancers && <p className="pd-note">Tell us how many guests are coming and the group sets the number of teachers.</p>}
            {show.costumes && (
              <div className="pd-line pd-line-wrap">
                <span id="pd-hues">Costume colours</span>
                <div className="pd-dots" role="group" aria-labelledby="pd-hues">
                  {troupe.costumes.map((c) => <button key={c.hue} type="button" aria-pressed={hues.includes(c.hue)} aria-label={c.name} title={c.name} onClick={() => toggleHue(c.hue)} style={{ "--c": HUES[c.hue][0], "--c2": HUES[c.hue][1] } as React.CSSProperties}><Check size={18} weight="bold" /></button>)}
                </div>
              </div>
            )}
            <div className="pd-line pd-line-wrap">
              <span id="pd-extra">Add to it</span>
              <div className="pd-chips" role="group" aria-labelledby="pd-extra">
                {offered.map((x) => <button key={x.id} type="button" aria-pressed={extras.includes(x.id)} title={x.text} onClick={() => setExtras((l) => (l.includes(x.id) ? l.filter((y) => y !== x.id) : [...l, x.id]))}>{extras.includes(x.id) ? <Check size={16} weight="bold" /> : <Plus size={16} weight="bold" />}{x.name}</button>)}
              </div>
            </div>
            <div className="pd-line pd-line-wrap">
              <span id="pd-len">Length</span>
              <div className="pd-chips" role="group" aria-labelledby="pd-len">
                {show.lengths.map((n) => <button key={n} type="button" aria-pressed={n === length} onClick={() => setLength(n)}>{n} min</button>)}
              </div>
            </div>
          </fieldset>

          <fieldset>
            <legend>Your event</legend>
            <div className="pd-fields">
              <label>Date<input type="date" min={today || undefined} value={date} onChange={(e) => setDate(e.target.value)} /></label>
              <label>Show starts<input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></label>
              <label>Town or venue<input type="text" maxLength={80} value={place} placeholder="Ponsonby, Auckland" onChange={(e) => setPlace(e.target.value)} /></label>
              <label>Guests<input type="text" inputMode="numeric" maxLength={5} value={guests} placeholder="80" onChange={(e) => setGuests(e.target.value.replace(/\D/g, ""))} /></label>
            </div>
          </fieldset>
        </div>

        <div className="pd-bill" ref={bill} id="programme">
          {show.dancers && <Plumes count={dancers} hues={show.costumes ? hues : ["red", "gold"]} />}
          <h3>{show.name}</h3>
          <p className="pd-bill-when">{date ? longDate(date) : "Your date"}{place.trim() && <><br />{place.trim()}</>}</p>
          <ol>
            {parts.map((p, i) => <li key={p.title}><b>{p.at ?? (i ? "Then" : "First")}</b><span>{p.title}{p.min ? <small>{p.min} minutes</small> : null}</span></li>)}
          </ol>
          {cast.length > 0 && <p className="pd-bill-cast"><b>Cast</b> {cast.join(", ")}</p>}
          {colours.length > 0 && <p className="pd-bill-cast"><b>In</b> {colours.join(", ")}</p>}
          <button type="button" className="pd-btn" onClick={send}>{copied === "yes" ? "Request copied" : live ? "Copy and open the chat" : "Copy my quote request"}</button>
          {copied === "no" && <textarea readOnly rows={8} value={text} aria-label="Your request" onFocus={(e) => e.currentTarget.select()} />}
          <p className="pd-small" role="status">{live ? "Paste it in the Kiosk chat. Quotes are free." : "Once the page is live, this goes to the Kiosk chat. Quotes are free."}</p>
        </div>
      </div>
      {bar === "quote" && <a className="pd-btn pd-float" href="#plan">Get a free quote</a>}
      {bar === "review" && <a className="pd-bar" href="#programme"><span><b>{show.name}</b>{cast[0] ? `${cast[0]}, ` : ""}{length} minutes</span><strong>Review</strong></a>}
    </section>
  );
}
