import Link from "next/link";
import * as Ph from "@phosphor-icons/react/dist/ssr";
import { DAYS, clock, parseTimes } from "@/lib/timetable";
import { daysLabel, type Entry } from "./TypeSections";

// Visual das academias (referências que o Carlos mandou em 23/dez): capa preta com a palavra gigante na vertical, título cortado ao meio,
// mosaico de fotos com painéis na cor da academia. Fotos em preto e branco, para as fotos do dono combinarem entre si.

type ClassAd = { id: string; kind: string; title: string; description: string; images: string[]; priceCents: number };

const SPORTS: [string, RegExp][] = [
  ["Jiu-jitsu", /jiu.?jitsu|\bbjj\b/i], ["Capoeira", /capoeira/i], ["Muay Thai", /muay.?thai/i], ["Kickboxing", /kick.?box/i], ["Boxing", /\bboxing\b/i],
  ["Karate", /karate/i], ["Judo", /\bjudo\b/i], ["Taekwondo", /tae.?kwon/i], ["Kung Fu", /kung.?fu/i], ["Wrestling", /wrestling/i], ["MMA", /\bmma\b/i],
  ["CrossFit", /crossfit/i], ["Pilates", /pilates/i], ["Yoga", /\byoga\b/i], ["Dance", /\bdanc(e|ing)\b/i], ["Samba", /samba/i],
];

/** A palavra gigante da capa: a arte marcial da academia, tirada do nome, da frase, da descrição ou das aulas. */
export function sportOf(texts: (string | null | undefined)[]) {
  for (const t of texts) {
    const found = SPORTS.map(([word, re]) => ({ word, at: t ? t.search(re) : -1 })).filter((f) => f.at >= 0).sort((a, b) => a.at - b.at)[0];
    if (found) return found.word;
  }
  return "Train";
}

/** A cor da academia clareada até dar para ler em cima do preto (contraste 4,5). */
export function readableOnBlack(hex: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return "#ffffff";
  let rgb = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16));
  const lum = () => {
    const [r, g, b] = rgb.map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  for (let i = 0; i < 20 && (lum() + 0.05) / 0.05 < 4.5; i++) rgb = rgb.map((v) => Math.round(v + (255 - v) * 0.08));
  return `rgb(${rgb.join(" ")})`;
}

/** Palavra cortada ao meio, com a metade de cima deslocada. */
export const Cut = ({ children }: { children: string }) => <span className="ac-cut" data-t={children}>{children}</span>;

/** Capa: a arte marcial em branco, o resto da frase na cor da academia, a foto saindo do preto e a palavra gigante na vertical. */
export function AcademyHero({ word, kicker, title, text, photo, children }: { word: string; kicker: string; title: string; text: string; photo?: string; children: React.ReactNode }) {
  // "Jiu-jitsu for all" não repete a palavra: fica "JIU-JITSU" e depois "FOR ALL".
  const rest = title.toLowerCase().startsWith(word.toLowerCase()) ? title.slice(word.length).replace(/^[\s:,.!–—-]+/, "") : title;
  return (
    <section className="ac-hero" style={{ "--n": word.length } as React.CSSProperties}>
      {photo && <img src={photo} alt="" fetchPriority="high" />}
      <span className="ac-side" aria-hidden="true">{word}</span>
      <div>
        <span className="sf-kicker">{kicker}</span>
        <h1><Cut>{word}</Cut> {rest && <span>{rest}</span>}</h1>
        <p>{text}</p>
        {children}
      </div>
    </section>
  );
}

/** A palavra repetida em fileiras, bem apagada, como fundo. */
export const WordWall = ({ word }: { word: string }) => (
  <div className="ac-wall" aria-hidden="true">{Array.from({ length: 6 }, (_, i) => <span key={i}>{word} {word} {word} {word}</span>)}</div>
);

/** Aulas em mosaico: foto e painel lado a lado, com os painéis alternando entre a cor da academia e cinza-escuro. */
export function ClassMosaic({ ads, href, price }: { ads: ClassAd[]; href: (id: string) => string; price: (id: string) => string | null }) {
  return (
    <div className="ac-mosaic">
      {ads.map((ad) => {
        const days = daysLabel(ad.description);
        const text = ad.description.split("\n").filter((l) => parseTimes(l).length === 0).join(" ").trim();
        const cost = price(ad.id);
        return (
          <Link key={ad.id} href={href(ad.id)} className="ac-class">
            <span className="ac-photo">{ad.images[0] && <img src={ad.images[0]} alt="" loading="lazy" />}</span>
            <span className="ac-panel">
              <b>{ad.title}</b>
              <span className="ac-text">{text.length > 110 ? `${text.slice(0, text.lastIndexOf(" ", 110))}…` : text}</span>
              <span className="ac-days">{days || "Ask for times"}{cost && <> · {cost}</>}</span>
              <em>See the class <Ph.CaretRight size={13} weight="fill" /></em>
            </span>
          </Link>
        );
      })}
    </div>
  );
}

/** Números reais, contados na grade de horários (nunca digitados). */
export function WeekNumbers({ week, photo }: { week: Entry[]; photo?: string }) {
  if (week.length < 4) return null;
  const days = new Set(week.map((e) => e.day)).size;
  const first = Math.min(...week.map((e) => e.start));
  const kinds = new Set(week.map((e) => e.id)).size;
  const stats: [string, string][] = [
    [String(week.length), "classes a week"],
    [String(days), days === 1 ? "training day" : "training days"],
    [String(kinds), kinds === 1 ? "kind of class" : "kinds of class"],
    [clock(first), `first class, ${DAYS[week.find((e) => e.start === first)!.day]}`],
  ];
  return (
    <section className="ac-numbers">
      <div>
        <h2><Cut>Every week</Cut> there&rsquo;s a class for you</h2>
        <dl>{stats.map(([n, label]) => <div key={label} data-n={n.length < 4 ? n : ""}><dd>{n}</dd><dt>{label}</dt></div>)}</dl>
      </div>
      {photo && <img src={photo} alt="" loading="lazy" />}
    </section>
  );
}
