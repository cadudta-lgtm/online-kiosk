"use client";
import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n/client";

/** Contagem regressiva da oferta relâmpago (ex.: 23:59:12). */
export function Countdown({ until, label }: { until: string; label?: string }) {
  const { t } = useI18n();
  const end = new Date(until).getTime();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, end - (now ?? end - 1));
  if (now !== null && left === 0) return <span className="countdown">{t("countdown.ended")}</span>;
  const h = Math.floor(left / 36e5), m = Math.floor((left % 36e5) / 6e4), s = Math.floor((left % 6e4) / 1e3);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <span className="countdown" suppressHydrationWarning>
      {label ?? t("countdown.endsIn")} {now === null ? "…" : `${pad(h)}:${pad(m)}:${pad(s)}`}
    </span>
  );
}
