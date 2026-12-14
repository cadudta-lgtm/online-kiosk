"use client";
import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/** Envia um evento anônimo para as estatísticas do admin (sem cookies, sem dados pessoais). */
export function track(type: string, data: { ref?: string; query?: string; source?: string; path?: string } = {}) {
  try {
    const body = JSON.stringify({ type, path: data.path ?? window.location.pathname, ...data });
    if (navigator.sendBeacon) navigator.sendBeacon("/api/track", new Blob([body], { type: "text/plain" }));
    else fetch("/api/track", { method: "POST", body, keepalive: true });
  } catch { /* ignora */ }
}

/** Conta uma página vista a cada navegação (e a busca feita, quando é /search). */
export function Tracker() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    const sp = new URLSearchParams(search);
    // Origem: QR code / cartão (?src=), ou o domínio do site externo que mandou a pessoa.
    let source = sp.get("src") ?? undefined;
    if (!source && document.referrer) {
      try { const r = new URL(document.referrer); if (r.host !== window.location.host) source = r.hostname.replace(/^www\./, ""); } catch { /* ignora */ }
    }
    const ref = pathname.match(/^\/(?:listing|store)\/([^/]+)/)?.[1];
    track("pageview", { path: pathname, ref, source });
    const q = sp.get("q");
    if (pathname === "/search" && q) track("search", { query: q });
  }, [pathname, search]);
  return null;
}
