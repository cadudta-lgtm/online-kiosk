import { createHash } from "crypto";
import { cloudflare } from "./cloudflare";
import { db } from "./db";

// Estatísticas próprias e anônimas para o painel do admin.
// Privacy Act 2020 (NZ): não guardamos IP, e-mail, nome nem id de conta. O "visitor" é um hash que
// muda todo dia (IP + navegador + data NZ + segredo do site): conta visitantes únicos sem identificar ninguém.

// Leituras de QR code e cliques no cartão-botão chegam como "pageview" com source "qr" ou "card".
export const EVENT_TYPES = ["pageview", "share_listing", "share_card", "search"] as const;
export type EventType = (typeof EVENT_TYPES)[number];

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|monitor|curl|wget|python|axios/i;

/** Dia de hoje no fuso da NZ (AAAA-MM-DD). */
export function nzDay(d = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Pacific/Auckland" }).format(d);
}

export function isBot(ua: string) {
  return !ua || BOT.test(ua);
}

export function visitorId(h: Headers) {
  const ip = (cloudflare() && h.get("cf-connecting-ip")) || (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "0";
  const ua = h.get("user-agent") ?? "";
  return createHash("sha256").update(`${ip}|${ua}|${nzDay()}|${process.env.AUTH_SECRET ?? "kiosk"}`).digest("hex").slice(0, 20);
}

const clip = (s: unknown, n: number) => (typeof s === "string" && s.trim() ? s.trim().slice(0, n) : null);

/** Grava um evento. Nunca derruba a página: erros são ignorados. */
export async function recordEvent(h: Headers, e: { type: EventType; path?: unknown; ref?: unknown; query?: unknown; source?: unknown }) {
  const ua = h.get("user-agent") ?? "";
  if (isBot(ua)) return;
  // Respeita "Do Not Track" e "Global Privacy Control".
  if (h.get("dnt") === "1" || h.get("sec-gpc") === "1") return;
  const path = clip(e.path, 200)?.split("?")[0] ?? null;
  if (path?.startsWith("/admin") || path?.startsWith("/api")) return;
  try {
    await db.siteEvent.create({
      data: {
        type: e.type,
        path,
        ref: clip(e.ref, 80),
        query: e.type === "search" ? clip(String(e.query ?? "").toLowerCase().replace(/\s+/g, " "), 60) : null,
        source: clip(e.source, 80),
        visitor: visitorId(h),
        device: /mobi|android|iphone|ipad/i.test(ua) ? "mobile" : "desktop",
      },
    });
  } catch { /* estatística nunca atrapalha o site */ }
}
