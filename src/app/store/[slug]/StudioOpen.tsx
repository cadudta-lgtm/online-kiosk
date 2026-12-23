"use client";
// "Aberto agora": calculado no navegador para nunca ficar velho numa página guardada.
import { useEffect, useState } from "react";
import { openText, type Salon } from "@/lib/salons";

export function StudioOpen({ open, closed }: Pick<Salon, "open" | "closed">) {
  const [now, setNow] = useState<ReturnType<typeof openText>>(null);
  useEffect(() => {
    const tick = () => setNow(openText({ open, closed }));
    tick();
    const t = setInterval(tick, 60_000);
    return () => clearInterval(t);
  }, [open, closed]);
  return <p className={`vl-open${now?.open ? " on" : ""}`}>{now?.text ?? "Open Monday to Saturday"}</p>;
}
