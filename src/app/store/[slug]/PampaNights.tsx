"use client";
// A semana com as noites de trailer acesas. O dia de hoje (na Nova Zelândia) só aparece depois que a página carrega.
import { useEffect, useState } from "react";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function PampaNights({ nights }: { nights: number[] }) {
  const [today, setToday] = useState<number>();
  useEffect(() => setToday(DAYS.indexOf(new Date().toLocaleDateString("en-NZ", { weekday: "long", timeZone: "Pacific/Auckland" }))), []);
  return (
    <ul className="pa-week" aria-label="Trailer evenings">
      {[1, 2, 3, 4, 5, 6, 0].map((d) => <li key={d} className={nights.includes(d) ? "on" : undefined} aria-current={d === today ? "date" : undefined}><span aria-hidden="true">{DAYS[d].slice(0, 3)}</span><span className="sr-only">{`${DAYS[d]}: ${nights.includes(d) ? "open in the evening" : "closed"}${d === today ? " (today)" : ""}`}</span></li>)}
    </ul>
  );
}
