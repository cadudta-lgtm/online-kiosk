"use client";
// Página da agência de intercâmbio. Atrás dela a viagem anda com a rolagem: o voo, o dia, o pôr do sol e a noite na cidade.
// Regra do Carlos: nenhum preço na primeira página; os preços ficam em base + /prices.
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, List, Phone, WhatsappLogo } from "@phosphor-icons/react";
import { addDays, isoDay, lastWebinar, nextWeekday, toDay, type Exchange, type Lang, type Shot, type Text } from "@/lib/exchange";
import { nzNow } from "@/lib/shifts";

const UI = {
  days: { en: "First days", pt: "Primeiros dias" }, courses: { en: "Courses", pt: "Cursos" }, work: { en: "Work", pt: "Trabalho" }, stay: { en: "Stay", pt: "Hospedagem" }, prices: { en: "Prices", pt: "Preços" }, contact: { en: "Contact", pt: "Contato" },
  plan: { en: "Plan my exchange", pt: "Planejar meu intercâmbio" }, here: { en: "I'm already in Auckland", pt: "Já estou em Auckland" },
  inAkl: { en: "Now in Auckland", pt: "Agora em Auckland" }, inBr: { en: "Now in Brasília", pt: "Agora em Brasília" },
  landTitle: { en: "Pick your landing day", pt: "Escolha o dia da chegada" },
  landText: { en: "Your first days in Auckland, with the dates the team runs every week.", pt: "Seus primeiros dias em Auckland, com as datas que o time repete toda semana." },
  landing: { en: "I land on", pt: "Chego em" },
  webinar: { en: "Online orientation before you fly", pt: "Orientação online antes do embarque" },
  webinarNone: { en: "The monthly online orientation falls outside your dates. Ask the team how to join one.", pt: "A orientação online do mês fica fora das suas datas. Pergunte ao time como participar." },
  land: { en: "You land in Auckland", pt: "Você chega a Auckland" },
  mayStart: { en: "English courses also start on Mondays, so this can be your first day of class.", pt: "Os cursos de inglês também começam às segundas, então este pode ser seu primeiro dia de aula." },
  confirm: { en: "Dates can move around public holidays. The team confirms each one.", pt: "As datas podem mudar perto de feriados. O time confirma cada uma." },
  helpTitle: { en: "What the Auckland team does with you", pt: "O que o time de Auckland faz com você" },
  coursesTitle: { en: "How is your English today?", pt: "Como está seu inglês hoje?" },
  onlyWork: { en: "Only courses with work rights", pt: "Só cursos com direito a trabalho" },
  from: { en: "from", pt: "a partir de" }, weeks: { en: "weeks", pt: "semanas" }, age: { en: "ages", pt: "idade" }, monday: { en: "starts on Mondays", pt: "começa às segundas" }, dateAsk: { en: "start date on request", pt: "início a combinar" },
  choose: { en: "Add to my plan", pt: "Pôr no meu plano" }, chosen: { en: "In your plan", pt: "No seu plano" }, details: { en: "Details", pt: "Detalhes" },
  noTest: { en: "You don't need to speak English to start. A placement test on arrival sets your class.", pt: "Não precisa falar inglês para começar. Um teste de nivelamento na chegada define sua turma." },
  rules: { en: "Read the rules at Immigration New Zealand", pt: "Leia as regras na Immigration New Zealand" },
  renewTitle: { en: "Already here and want to stay longer?", pt: "Já está aqui e quer ficar mais?" },
  renewText: { en: "Choose what is about to run out and send it to the team.", pt: "Marque o que está para vencer e mande para o time." },
  planTitle: { en: "Your plan, ready to send", pt: "Seu plano, pronto para enviar" },
  planText: { en: "Fill in what you know. The team answers with a quote.", pt: "Preencha o que você já sabe. O time responde com um orçamento." },
  iWant: { en: "I want to", pt: "Eu quero" }, come: { en: "Come to Auckland", pt: "Ir para Auckland" }, extend: { en: "Stay longer in Auckland", pt: "Ficar mais em Auckland" },
  course: { en: "Course", pt: "Curso" }, notSure: { en: "Help me choose", pt: "Me ajude a escolher" }, length: { en: "Length", pt: "Duração" },
  include: { en: "I also need", pt: "Também preciso de" }, renewList: { en: "I need to renew", pt: "Preciso renovar" },
  copy: { en: "Copy my plan", pt: "Copiar meu plano" }, copyOpen: { en: "Copy and open the chat", pt: "Copiar e abrir o chat" }, copied: { en: "Plan copied", pt: "Plano copiado" },
  paste: { en: "Now paste it in the conversation.", pt: "Agora cole na conversa." }, manual: { en: "Copy the text above and paste it in the conversation.", pt: "Copie o texto acima e cole na conversa." },
  contactTitle: { en: "Talk to the Auckland team", pt: "Fale com o time de Auckland" },
  open: { en: "The team is in now, until 5 pm.", pt: "O time está atendendo agora, até as 17h." }, closed: { en: "Closed right now.", pt: "Fechado agora." },
  hours: { en: "Monday to Friday, 10 am to 5 pm, Auckland time", pt: "Segunda a sexta, das 10h às 17h, hora de Auckland" },
  call: { en: "Call", pt: "Ligar" }, site: { en: "Official website", pt: "Site oficial" }, chat: { en: "Chat on Kiosk", pt: "Chat no Kiosk" }, card: { en: "Business card", pt: "Cartão de visita" },
  more: { en: "Also from the team", pt: "Também com o time" }, menu: { en: "Menu", pt: "Menu" },
} satisfies Record<string, Text>;
const EXTRAS: { id: string; label: Text }[] = [
  { id: "visa", label: { en: "Help with visa paperwork", pt: "Ajuda com a papelada do visto" } }, { id: "bed", label: { en: "Accommodation", pt: "Hospedagem" } },
  { id: "cover", label: { en: "Travel insurance", pt: "Seguro viagem" } }, { id: "flight", label: { en: "Flights", pt: "Passagem aérea" } }, { id: "money", label: { en: "Currency exchange", pt: "Câmbio" } },
];
const Pic = ({ s, lang }: { s: Shot; lang: Lang }) => <img src={s.img} alt={s.alt[lang]} style={{ objectPosition: s.pos }} loading="lazy" />;
const LANG_KEY = "kiosk-voyage-lang";

export function Voyage({ x, name, logo, words, base, chat, live, prices, links, extra, social, website, item, pricesPage, children }: {
  x: Exchange; name: string; logo: string | null; words: string | null; base: string; chat: string; live: boolean; prices?: string; links: Record<string, string>; extra: { title: string; href: string }[];
  social: { label: string; href: string }[]; website?: string; item?: { title: string; text: string; price: string; img?: string }; pricesPage?: ReactNode; children?: ReactNode;
}) {
  const [lang, setLang] = useState<Lang>("en");
  const [now, setNow] = useState<Date | null>(null); // só no navegador: a página guardada não pode mostrar hora velha
  const [land, setLand] = useState("");
  const [level, setLevel] = useState(0);
  const [onlyWork, setOnlyWork] = useState(false);
  const [mode, setMode] = useState<"come" | "extend">("come");
  const [course, setCourse] = useState("");
  const [weeks, setWeeks] = useState(x.shortestWork);
  const [need, setNeed] = useState<string[]>([]);
  const [renew, setRenew] = useState<number[]>([]);
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const [sky, setSky] = useState(0);
  const menu = useRef<HTMLDetailsElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const t = (v: Text) => v[lang];
  const pick = (l: Lang) => { setLang(l); try { localStorage.setItem(LANG_KEY, l); } catch { /* sem armazenamento, vale só nesta visita */ } };

  useEffect(() => {
    try { if (localStorage.getItem(LANG_KEY) === "pt") setLang("pt"); } catch { /* idem */ }
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 20_000);
    const close = (e: MouseEvent) => { const d = menu.current; if (d?.open && !(e.target as Element).closest("summary")) d.open = false; };
    document.addEventListener("click", close);
    return () => { clearInterval(id); document.removeEventListener("click", close); };
  }, []);

  // O céu muda quando o meio da tela entra em outra parte da página.
  useEffect(() => {
    const parts = [...root.current!.querySelectorAll<HTMLElement>("[data-sky]")];
    const io = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) setSky(Number((e.target as HTMLElement).dataset.sky)); }, { rootMargin: "-50% 0px -50% 0px" });
    parts.forEach((p) => io.observe(p));
    return () => io.disconnect();
  }, [pricesPage]);

  const nz = now ? nzNow(now) : null;
  const today = nz ? toDay(`${nz.y}-${String(nz.m).padStart(2, "0")}-${String(nz.d).padStart(2, "0")}`) : null;
  useEffect(() => { if (today && !land) setLand(isoDay(addDays(today, 90))); }, [today, land]);
  const locale = lang === "pt" ? "pt-BR" : "en-NZ";
  const day = (d: Date, o: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long" }) => d.toLocaleDateString(locale, { timeZone: "UTC", ...o });
  const time = (zone: string) => now?.toLocaleTimeString(locale, { timeZone: zone, weekday: "short", hour: "numeric", minute: "2-digit" });
  const teamIn = !!nz && nz.day >= 1 && nz.day <= 5 && nz.min >= x.hours.from * 60 && nz.min < x.hours.to * 60;

  const landing = land && today && toDay(land) >= today ? toDay(land) : null;
  const steps = useMemo(() => {
    if (!landing || !today) return null;
    const web = lastWebinar(today, landing, x.webinar);
    const after = [{ on: nextWeekday(landing, x.welcome.weekday), text: x.welcome.text, more: UI.mayStart }, { on: nextWeekday(landing, x.tour.weekday), text: x.tour.text, more: undefined }].sort((a, b) => a.on.getTime() - b.on.getTime());
    return { web, after };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [land, today?.getTime(), x]);

  const list = x.courses.filter((c) => c.level <= level && (!onlyWork || c.work));
  const chosen = x.courses.find((c) => c.ad === course);
  const minWeeks = chosen?.weeks ?? 2;
  const choose = (ad: string) => { const c = x.courses.find((y) => y.ad === ad); setCourse(ad); setMode("come"); if (c) setWeeks(c.weeks); };
  const text = mode === "come"
    ? [
        lang === "pt" ? `Olá, ${name}! Quero planejar meu intercâmbio em Auckland.` : `Hi ${name}! I'd like to plan an exchange in Auckland.`,
        `${t(UI.course)}: ${chosen ? t(chosen.name) : t(UI.notSure)}`, `${t(UI.length)}: ${weeks} ${t(UI.weeks)}`,
        ...(landing ? [`${t(UI.landing)}: ${day(landing, { day: "numeric", month: "long", year: "numeric" })}`] : []),
        ...(need.length ? [`${t(UI.include)}: ${EXTRAS.filter((e) => need.includes(e.id)).map((e) => t(e.label)).join(", ")}`] : []),
        lang === "pt" ? "Podem me mandar um orçamento?" : "Could you send me a quote?",
      ].join("\n")
    : [
        lang === "pt" ? `Olá, ${name}! Já estou em Auckland e quero ficar mais.` : `Hi ${name}! I'm already in Auckland and want to stay longer.`,
        ...(renew.length ? [`${t(UI.renewList)}: ${renew.map((i) => t(x.renew[i])).join(", ")}`] : []),
        lang === "pt" ? "Podem me ajudar com os próximos passos?" : "Could you help me with the next steps?",
      ].join("\n");
  useEffect(() => setCopied(""), [text]);
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied("yes"); if (live) location.href = chat; } catch { setCopied("no"); } };
  const flip = <V,>(all: V[], v: V) => (all.includes(v) ? all.filter((y) => y !== v) : [...all, v]);

  const home = pricesPage ? base : "";
  const nav: [string, string][] = [[`${home}#first-days`, t(UI.days)], [`${home}#courses`, t(UI.courses)], [`${home}#work`, t(UI.work)], [`${home}#stay`, t(UI.stay)], ...(prices ? [[prices, t(UI.prices)] as [string, string]] : []), [`${home}#contact`, t(UI.contact)]];
  const items = nav.map(([to, label]) => <Link key={to} href={to} aria-current={pricesPage && to === prices ? "page" : undefined}>{label}</Link>);
  const langs = <div className="vy-lang" role="group" aria-label="Language / Idioma">{(["en", "pt"] as const).map((l) => <button key={l} type="button" lang={l} aria-label={l === "en" ? "English" : "Português"} aria-pressed={l === lang} onClick={() => pick(l)}>{l.toUpperCase()}</button>)}</div>;
  const [first, ...rest] = x.stay.shots;

  return (
    <div ref={root} lang={pricesPage ? "en" : lang} className="vy-root">
      <div className="vy-sky" aria-hidden="true">{x.skies.map((src, i) => <img key={src} src={src} alt="" className={i === (pricesPage ? 3 : sky) ? "on" : undefined} />)}</div>

      <header className="vy-nav">
        <Link href={base || "#top"} className="vy-brand">{logo ? <img src={logo} alt={name} /> : <b>{name}</b>}</Link>
        <nav aria-label={`${name} menu`}>{items}</nav>
        {!pricesPage && langs}
        <Link href={`${home}#plan`} className="vy-btn vy-top">{t(UI.plan)}</Link>
        <details className="vy-more" ref={menu}><summary aria-label={t(UI.menu)}><List size={26} weight="bold" /></summary><div>{items}</div></details>
      </header>

      {pricesPage ?? (
        <>
          <section className="vy-hero" data-sky={0}>
            <h1>{lang === "en" && words ? words : t(x.headline)}</h1>
            <p>{t(x.sub)}</p>
            <div className="vy-actions">
              <a href="#plan" className="vy-btn" onClick={() => setMode("come")}>{t(UI.plan)}</a>
              <a href="#renew" className="vy-link">{t(UI.here)}</a>
            </div>
            <dl className="vy-clocks">
              <div><dt>{t(UI.inBr)}</dt><dd>{time("America/Sao_Paulo") ?? "\u00a0"}</dd></div>
              <div><dt>{t(UI.inAkl)}</dt><dd>{time("Pacific/Auckland") ?? "\u00a0"}</dd></div>
            </dl>
          </section>

          {item && (
            <section id="item" className="vy-paper vy-item" data-sky={0}>
              {item.img && <img src={item.img} alt="" />}
              <div><h2>{item.title}</h2><p>{item.text}</p><b>{item.price}</b><div className="vy-actions"><a href="#plan" className="vy-btn" onClick={() => links[item.title] && choose(x.courses.some((c) => c.ad === item.title) ? item.title : "")}>{t(UI.plan)}</a>{prices && <Link href={prices} className="vy-link">{t(UI.prices)}</Link>}</div></div>
            </section>
          )}

          <section id="first-days" className="vy-paper vy-days" data-sky={1}>
            <div className="vy-land">
              <h2>{t(UI.landTitle)}</h2>
              <p>{t(UI.landText)}</p>
              <label>{t(UI.landing)}<input type="date" min={today ? isoDay(today) : undefined} value={land} onChange={(e) => setLand(e.target.value)} /></label>
              <small>{t(UI.confirm)}</small>
            </div>
            <ol aria-live="polite">
              {steps && landing ? (
                <>
                  <li>{steps.web ? <><time dateTime={isoDay(steps.web)}>{day(steps.web)}</time><p><b>{t(UI.webinar)}</b>{t(x.webinar.time)}</p></> : <><time>{t(UI.webinar)}</time><p>{t(UI.webinarNone)}</p></>}</li>
                  <li className="big"><time dateTime={land}>{day(landing)}</time><p><b>{t(UI.land)}</b></p></li>
                  {steps.after.map((s) => <li key={isoDay(s.on)}><time dateTime={isoDay(s.on)}>{day(s.on)}</time><p><b>{t(s.text)}</b>{s.more && t(s.more)}</p></li>)}
                </>
              ) : <li className="vy-wait" />}
            </ol>
          </section>

          <section className="vy-help" data-sky={1}>
            <h2>{t(UI.helpTitle)}</h2>
            <ul>{x.help.map((h) => <li key={h.title.en} className={h.shot ? "shot" : undefined}>{h.shot && <Pic s={h.shot} lang={lang} />}<div><h3>{t(h.title)}</h3><p>{t(h.text)}</p></div></li>)}</ul>
          </section>

          <section id="courses" className="vy-courses" data-sky={2}>
            <h2>{t(UI.coursesTitle)}</h2>
            <div className="vy-filter">
              <div role="group" aria-label={t(UI.coursesTitle)}>{x.levels.map((l, i) => <button key={l.en} type="button" aria-pressed={i === level} onClick={() => setLevel(i)}>{t(l)}</button>)}</div>
              <label><input type="checkbox" checked={onlyWork} onChange={(e) => setOnlyWork(e.target.checked)} />{t(UI.onlyWork)}</label>
            </div>
            <ul>
              {list.map((c) => (
                <li key={c.ad}>
                  <div><h3>{t(c.name)}</h3><p>{t(c.text)}</p></div>
                  <p className="vy-meta"><span>{t(UI.from)} <b>{c.weeks} {t(UI.weeks)}</b></span>{c.hours && <span>{t(c.hours)}</span>}<span>{t(UI.age)} {c.age}+</span><span>{t(c.start ? UI.monday : UI.dateAsk)}</span></p>
                  <div className="vy-pick">
                    <button type="button" className="vy-btn" aria-pressed={course === c.ad} onClick={() => (course === c.ad ? setCourse("") : choose(c.ad))}>{course === c.ad && <Check size={18} weight="bold" />}{t(course === c.ad ? UI.chosen : UI.choose)}</button>
                    {links[c.ad] && <Link href={links[c.ad]} className="vy-link" aria-label={`${t(UI.details)}: ${t(c.name)}`}>{t(UI.details)}</Link>}
                  </div>
                </li>
              ))}
            </ul>
            <p>{t(UI.noTest)}</p>
          </section>

          <section id="work" className="vy-work" data-sky={2}>
            <Pic s={x.work.shot} lang={lang} />
            <div>
              <h2>{t(x.work.title)}</h2>
              <p>{t(x.work.text)}</p>
              <dl>{x.work.facts.map((f) => <div key={f.big}><dt>{f.big}</dt><dd>{t(f.label)}</dd></div>)}</dl>
              <p>{t(x.work.note)} <a href={x.work.url} target="_blank" rel="noopener noreferrer" className="vy-link">{t(UI.rules)} <ArrowUpRight size={17} weight="bold" /></a></p>
            </div>
          </section>

          <section id="stay" className="vy-stay" data-sky={3}>
            <div className="vy-shots">{first && <Pic s={first} lang={lang} />}{rest.map((s) => <Pic key={s.img} s={s} lang={lang} />)}</div>
            <div><h2>{t(x.stay.title)}</h2><p>{t(x.stay.text)}</p><ul>{x.stay.has.map((h) => <li key={h.en}><Check size={18} weight="bold" />{t(h)}</li>)}</ul></div>
          </section>

          <section id="renew" className="vy-renew" data-sky={3}>
            <div><h2>{t(UI.renewTitle)}</h2><p>{t(UI.renewText)}</p></div>
            <div className="vy-chips">{x.renew.map((r, i) => <button key={r.en} type="button" aria-pressed={renew.includes(i)} onClick={() => { setRenew(flip(renew, i)); setMode("extend"); }}>{renew.includes(i) && <Check size={18} weight="bold" />}{t(r)}</button>)}</div>
            <a href="#plan" className="vy-link" onClick={() => setMode("extend")}>{t(UI.extend)} <ArrowRight size={18} weight="bold" /></a>
          </section>

          {extra.length > 0 && <section className="vy-extra" data-sky={3}><h2>{t(UI.more)}</h2><ul>{extra.map((e) => <li key={e.href}><Link href={e.href} className="vy-link">{e.title}</Link></li>)}</ul></section>}

          <section id="plan" className="vy-paper vy-plan" data-sky={3}>
            <div className="vy-form">
              <h2>{t(UI.planTitle)}</h2>
              <p>{t(UI.planText)}</p>
              <fieldset><legend>{t(UI.iWant)}</legend><div className="vy-chips">{(["come", "extend"] as const).map((m) => <button key={m} type="button" aria-pressed={m === mode} onClick={() => setMode(m)}>{t(UI[m])}</button>)}</div></fieldset>
              {mode === "come" ? (
                <>
                  <label>{t(UI.course)}<select value={course} onChange={(e) => choose(e.target.value)}><option value="">{t(UI.notSure)}</option>{x.courses.map((c) => <option key={c.ad} value={c.ad}>{t(c.name)}</option>)}</select></label>
                  <div className="vy-two">
                    <label>{t(UI.landing)}<input type="date" min={today ? isoDay(today) : undefined} value={land} onChange={(e) => setLand(e.target.value)} /></label>
                    <label>{t(UI.length)}: {weeks} {t(UI.weeks)}<input type="range" min={minWeeks} max={52} value={Math.max(weeks, minWeeks)} onChange={(e) => setWeeks(Number(e.target.value))} /></label>
                  </div>
                  <fieldset><legend>{t(UI.include)}</legend><div className="vy-chips">{EXTRAS.map((e) => <button key={e.id} type="button" aria-pressed={need.includes(e.id)} onClick={() => setNeed(flip(need, e.id))}>{need.includes(e.id) && <Check size={18} weight="bold" />}{t(e.label)}</button>)}</div></fieldset>
                </>
              ) : (
                <fieldset><legend>{t(UI.renewList)}</legend><div className="vy-chips">{x.renew.map((r, i) => <button key={r.en} type="button" aria-pressed={renew.includes(i)} onClick={() => setRenew(flip(renew, i))}>{renew.includes(i) && <Check size={18} weight="bold" />}{t(r)}</button>)}</div></fieldset>
              )}
            </div>
            <div className="vy-note">
              <textarea readOnly rows={8} value={text} aria-label={t(UI.planTitle)} onFocus={(e) => e.currentTarget.select()} />
              <button type="button" className="vy-btn" onClick={copy}>{t(copied === "yes" ? UI.copied : live ? UI.copyOpen : UI.copy)}</button>
              <p role="status">{copied === "yes" ? t(UI.paste) : copied === "no" ? t(UI.manual) : ""}</p>
            </div>
          </section>

          <section id="contact" className="vy-contact" data-sky={3}>
            <h2>{t(UI.contactTitle)}</h2>
            <p>{now && <b>{t(teamIn ? UI.open : UI.closed)} </b>}{t(UI.hours)}.</p>
            <p>{t(x.visit)}</p>
            <div className="vy-ways">
              <a href={x.whatsapp} target="_blank" rel="noopener noreferrer"><WhatsappLogo size={28} /><span><b>WhatsApp</b>{name}</span></a>
              <a href={`tel:${x.tel}`}><Phone size={28} /><span><b>{t(UI.call)}</b>{x.phone}</span></a>
            </div>
            <footer>
              {live && <Link href={chat}>{t(UI.chat)}</Link>}
              {social.map((s) => <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>)}
              {website && <a href={website} target="_blank" rel="noopener noreferrer">{t(UI.site)}</a>}
              {live && <Link href={`${base}/card`}>{t(UI.card)}</Link>}
            </footer>
          </section>
          {children}
        </>
      )}
    </div>
  );
}
