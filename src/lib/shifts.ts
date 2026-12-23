// Horários de restaurante no fuso da Nova Zelândia, seja qual for o relógio de quem abre a página.
import type { Pause, Shifts } from "./storefronts";

const TZ = "Pacific/Auckland";
const WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Dia da semana e minutos desde a meia-noite, agora, na NZ. */
export function nzNow(at = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-NZ", { timeZone: TZ, weekday: "short", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(at).map((x) => [x.type, x.value]));
  return { day: WEEK.indexOf(p.weekday.slice(0, 3)), min: Number(p.hour) * 60 + Number(p.minute), y: Number(p.year), m: Number(p.month), d: Number(p.day) };
}

/** 1050 -> "5:30pm" */
export function clock(min: number) {
  const h = Math.floor(min / 60), m = min % 60;
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""}${h < 12 ? "am" : "pm"}`;
}

/** A pausa (férias da casa) só vale até o dia da volta; depois disso a página volta ao normal sozinha. */
export function pausedNow(pause: Pause | undefined, at = new Date()) {
  if (!pause) return undefined;
  const { y, m, d } = nzNow(at);
  return new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10) < pause.until ? pause : undefined;
}

/** Os próximos dias em que a casa abre, com os horários de mesa: de 30 em 30 min, até 1 h antes de fechar e com 1 h de antecedência. Durante a pausa, a lista começa no dia da volta. */
export function openDays(shifts: Shifts, count: number, at = new Date(), pause?: Pause) {
  const now = nzNow(at);
  const out: { key: string; label: string; date: string; times: number[] }[] = [];
  const back = pausedNow(pause, at)?.until;
  const first = back ? Math.round((Date.parse(back) - Date.UTC(now.y, now.m - 1, now.d)) / 86_400_000) : 0;
  for (let i = first; i < first + 21 && out.length < count; i++) {
    const date = new Date(Date.UTC(now.y, now.m - 1, now.d + i));
    const times = (shifts[date.getUTCDay()] ?? []).flatMap(([a, b]) => Array.from({ length: Math.floor((b - 60 - a) / 30) + 1 }, (_, k) => a + k * 30)).filter((t) => i > 0 || t >= now.min + 60);
    if (times.length === 0) continue;
    const day = date.toLocaleDateString("en-NZ", { timeZone: "UTC", weekday: "short" });
    out.push({ key: date.toISOString().slice(0, 10), label: i === 0 ? "Today" : i === 1 ? "Tomorrow" : day, date: date.toLocaleDateString("en-NZ", { timeZone: "UTC", day: "numeric", month: "short" }), times });
  }
  return out;
}

/** "Open now, until 9pm" ou quando abre de novo. */
export function openStatus(shifts: Shifts, at = new Date(), pause?: Pause) {
  const off = pausedNow(pause, at);
  if (off) return { open: false, text: off.text };
  const { day, min } = nzNow(at);
  const cur = (shifts[day] ?? []).find(([a, b]) => min >= a && min < b);
  if (cur) return { open: true, text: `Open now, until ${clock(cur[1])}` };
  for (let i = 0; i < 8; i++) {
    const next = (shifts[(day + i) % 7] ?? []).find(([a]) => i > 0 || a > min);
    if (next) return { open: false, text: `Opens ${i === 0 ? "today" : i === 1 ? "tomorrow" : WEEK[(day + i) % 7]} at ${clock(next[0])}` };
  }
  return null;
}
