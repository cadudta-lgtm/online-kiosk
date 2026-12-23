// Horário das aulas (lojas do tipo "academy"). Não usa o banco: o dono escreve uma linha na descrição da aula, por exemplo
//   Times: Mon, Wed 6pm-7pm; Sat 10:00-11:30
// e a página monta a grade da semana. Linha que não dá para entender é ignorada (o texto continua na descrição).

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
export const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;
export type Slot = { day: number; start: number; end: number | null }; // minutos desde a meia-noite

const LINE = /^\s*(?:times?|timetable|schedule)\s*:\s*(.+)$/gim;
const DAY = "(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*";
const TIME = /(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?(?:\s*(?:-|–|—|to)\s*(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?)?/gi;

const dayIndex = (d: string) => DAYS.findIndex((x) => x.toLowerCase() === d.slice(0, 3).toLowerCase());

function minutes(h: string, m: string | undefined, half: string | undefined) {
  let hour = Number(h);
  const min = Number(m ?? 0);
  if (min > 59 || hour > 23 || (half && (hour < 1 || hour > 12))) return null;
  if (half) hour = (hour % 12) + (half.toLowerCase() === "pm" ? 12 : 0);
  return hour * 60 + min;
}

function daysIn(text: string) {
  if (/\b(daily|every day)\b/i.test(text)) return [0, 1, 2, 3, 4, 5, 6];
  const out = new Set<number>();
  for (const m of text.matchAll(new RegExp(`\\b(${DAY})(?:\\s*(?:-|–|—|to)\\s*(${DAY}))?`, "gi"))) {
    const from = dayIndex(m[1]);
    const to = m[2] ? dayIndex(m[2]) : from;
    for (let i = 0; i <= (to - from + 7) % 7; i++) out.add((from + i) % 7);
  }
  return [...out];
}

export function parseTimes(description: string): Slot[] {
  const slots = new Map<string, Slot>();
  for (const [, line] of description.matchAll(LINE)) {
    // Cada trecho é "dias + horas": "Mon, Wed 6pm-7pm, 7pm-8pm; Sat 10am".
    for (const m of line.matchAll(/([^\d;]+)([^;a-z]*\d(?:[^;a-z]|am\b|pm\b|to\b|and\b)*)/gi)) {
      const days = daysIn(m[1]);
      for (const t of m[2].matchAll(TIME)) {
        const [, h1, m1, half1, h2, m2, half2] = t;
        const end = h2 ? minutes(h2, m2, half2 ?? half1) : null;
        let start = minutes(h1, m1, half1 ?? half2);
        // "11-12pm" começa de manhã: sem am/pm no início, vale a metade do dia que deixa o começo antes do fim.
        if (start !== null && end !== null && !half1 && half2 && start >= end) start = minutes(h1, m1, half2.toLowerCase() === "pm" ? "am" : "pm");
        if (start === null || (h2 && end === null)) continue;
        for (const day of days) slots.set(`${day}-${start}`, { day, start, end: end !== null && end > start ? end : null });
      }
    }
  }
  return [...slots.values()].sort((a, b) => a.day - b.day || a.start - b.start);
}

export function clock(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""}${h < 12 ? "am" : "pm"}`;
}

/** Dia de hoje na Nova Zelândia (0 = segunda). */
export function todayNZ(now = new Date()) {
  return dayIndex(new Intl.DateTimeFormat("en-NZ", { weekday: "short", timeZone: "Pacific/Auckland" }).format(now));
}
