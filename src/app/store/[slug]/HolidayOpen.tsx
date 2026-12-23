"use client";
// No fim do ano a semana normal não vale: em vez de afirmar "aberto", pede para confirmar.
import { useEffect, useState } from "react";
import type { Shifts } from "@/lib/storefronts";
import { nzNow } from "@/lib/shifts";
import { OpenNow } from "./OpenNow";

/** "2026-12-25" -> true: de 24 de dezembro a 4 de janeiro. */
export const isHoliday = (date: string) => /-(12-2[4-9]|12-3[01]|01-0[1-4])$/.test(date);

export function HolidayOpen({ shifts, place }: { shifts: Shifts; place: string }) {
  const [holiday, setHoliday] = useState(false);
  useEffect(() => {
    const { y, m, d } = nzNow();
    setHoliday(isHoliday(`${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`));
  }, []);
  return holiday ? <p className="br-open">{place}: holiday hours, check before you come</p> : <OpenNow shifts={shifts} place={place} />;
}
