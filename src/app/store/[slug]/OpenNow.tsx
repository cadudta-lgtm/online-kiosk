"use client";
// "Aberto agora": calculado no navegador para nunca ficar velho numa página guardada.
import { useEffect, useState } from "react";
import type { Pause, Shifts } from "@/lib/storefronts";
import { openStatus } from "@/lib/shifts";

export function OpenNow({ shifts, place, pause }: { shifts: Shifts; place: string; pause?: Pause }) {
  const [now, setNow] = useState<ReturnType<typeof openStatus>>(null);
  useEffect(() => {
    const tick = () => setNow(openStatus(shifts, new Date(), pause));
    tick();
    const t = setInterval(tick, 60_000);
    return () => clearInterval(t);
  }, [shifts, pause]);
  return <p className={`br-open${now?.open ? " on" : ""}`}>{now ? `${place}: ${now.text}` : place}</p>;
}
