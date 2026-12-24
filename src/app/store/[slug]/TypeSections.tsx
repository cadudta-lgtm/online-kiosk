import Link from "next/link";
import type { Icon as PhIcon } from "@phosphor-icons/react";
import * as Ph from "@phosphor-icons/react/dist/ssr";
import type { Storefront } from "@/lib/storefronts";
import { DAYS, DAY_NAMES, clock, parseTimes, todayNZ } from "@/lib/timetable";

// Seções próprias de alguns tipos de página: grade de aulas e primeira aula (academy), formas de comprar (market).

type ClassAd = { id: string; kind: string; title: string; description: string };
export type Entry = { id: string; title: string; day: number; start: number; end: number | null };

/** Todas as aulas da semana, tiradas da linha "Times:" de cada anúncio de aula. */
export const weekOf = (ads: ClassAd[]): Entry[] =>
  ads.filter((a) => a.kind === "SERVICE")
    .flatMap((a) => parseTimes(a.description).map((s) => ({ ...s, id: a.id, title: a.title })))
    .sort((a, b) => a.day - b.day || a.start - b.start);

/** "Mon, Wed, Sat", para o cartão da aula. */
export const daysLabel = (description: string) => [...new Set(parseTimes(description).map((s) => DAYS[s.day]))].join(", ");

export function Timetable({ week, href, owner }: { week: Entry[]; href: (id: string) => string; owner: boolean }) {
  const today = todayNZ();
  const days = DAY_NAMES.map((name, day) => ({ name, day, list: week.filter((e) => e.day === day) })).filter((d) => d.list.length > 0);
  return (
    <section id="timetable" className="sf-week" aria-labelledby="timetable-title">
      <h2 id="timetable-title">Weekly timetable</h2>
      {days.length > 0 && <p>Tap a class to see who it&rsquo;s for and what to bring.</p>}
      {owner && (
        <p className="sf-week-tip">
          {days.length > 0 ? "To change a time, edit" : "Show your week here: add"} a line in the class description, like <b>Times: Mon, Wed 6pm-7pm; Sat 10am-11am</b>. Only you see this note.
        </p>
      )}
      <div className="sf-week-grid" style={{ "--days": days.length } as React.CSSProperties}>
        {days.map((d) => (
          <div key={d.day} className={d.day === today ? "sf-day today" : "sf-day"}>
            <h3>{d.name}{d.day === today && <small>Today</small>}</h3>
            <ul>
              {d.list.map((e) => (
                <li key={`${e.id}-${e.start}`}>
                  <Link href={href(e.id)}>
                    <time>{clock(e.start)}{e.end !== null && <> to {clock(e.end)}</>}</time>
                    <b>{e.title}</b>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Steps({ s }: { s: NonNullable<Storefront["steps"]> }) {
  return (
    <section className="sf-steps">
      <div><span className="sf-kicker">{s.kicker}</span><h2>{s.title}</h2></div>
      <ol>{s.items.map((it) => <li key={it.title}><b>{it.title}</b><p>{it.text}</p></li>)}</ol>
    </section>
  );
}

export function Channels({ c, href, icon }: { c: NonNullable<Storefront["channels"]>; href: string; icon: (n: string) => PhIcon }) {
  return (
    <section className="sf-channels">
      <h2>{c.title}</h2>
      <div>
        {c.items.map((it) => {
          const I = icon(it.icon);
          return (
            <Link key={it.title} href={href}>
              <I size={30} weight="duotone" />
              <b>{it.title}</b>
              <span>{it.text}</span>
              <em>{it.cta} <Ph.ArrowRight size={14} weight="bold" /></em>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
