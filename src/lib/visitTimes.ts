// Dias e horários para pedir uma visita, sempre no relógio da Nova Zelândia.

export type Opening = {
  open: Record<number, [number, number]>; // 0 = domingo; minutos desde a meia-noite. Dia sem horário = fechado
  closed: string[];                       // feriados e férias (AAAA-MM-DD)
};

const DAY = 86_400_000;
const key = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** Dia (meia-noite em UTC) e minutos agora na Nova Zelândia, seja qual for o relógio de quem abre a página. */
export function nzClock(at = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-NZ", { timeZone: "Pacific/Auckland", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(at).map((x) => [x.type, Number(x.value)]));
  return { today: Date.UTC(p.year, p.month - 1, p.day), min: p.hour * 60 + p.minute };
}
export const addDays = (day: string, n: number) => key(Date.parse(day) + n * DAY);
export const dayName = (day: string, weekday: "short" | "long" = "short") => new Date(day).toLocaleDateString("en-NZ", { timeZone: "UTC", weekday });
export const dayDate = (day: string) => new Date(day).toLocaleDateString("en-NZ", { timeZone: "UTC", day: "numeric", month: "short" });
export const hour = (m: number) => `${Math.floor(m / 60) % 12 || 12}${m % 60 ? `:${String(m % 60).padStart(2, "0")}` : ""}${m < 720 ? "am" : "pm"}`;
export const howLong = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}`);

const shift = (s: Opening, day: string) => (s.closed.includes(day) ? undefined : s.open[new Date(day).getUTCDay()]);

/** Os próximos dias abertos, com os horários em que uma visita de `min` minutos cabe (1 h de antecedência). */
export function visitDays(s: Opening, min: number, count = 12, at = new Date()) {
  const now = nzClock(at), first = key(now.today);
  const out: { day: string; today: boolean; times: number[] }[] = [];
  for (let n = 0; n < 40 && out.length < count; n++) {
    const day = addDays(first, n), open = shift(s, day);
    if (!open) continue;
    const times: number[] = [];
    for (let t = open[0]; t + min <= open[1]; t += 30) if (n > 0 || t >= now.min + 60) times.push(t);
    if (times.length) out.push({ day, today: n === 0, times });
  }
  return out;
}

export function openText(s: Opening, at = new Date()) {
  const { today, min } = nzClock(at), day = key(today), open = shift(s, day);
  if (open && min >= open[0] && min < open[1]) return { open: true, text: `Open now, until ${hour(open[1])}` };
  for (let n = 0; n < 21; n++) {
    const d = addDays(day, n), o = shift(s, d);
    if (o && (n > 0 || min < o[0])) return { open: false, text: `Opens ${n === 0 ? "today" : n === 1 ? "tomorrow" : `${dayName(d, "long")} ${dayDate(d)}`} at ${hour(o[0])}` };
  }
  return null;
}
