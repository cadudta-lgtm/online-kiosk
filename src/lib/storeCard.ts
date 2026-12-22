import { headers } from "next/headers";
import { db } from "./db";
import { externalUrl } from "./format";
import { STORE_SEGMENTS } from "./categories";

import { isCardTheme, type CardTheme, type CardContact } from "./cardThemes";
export { CARD_THEMES, isCardTheme, type CardTheme } from "./cardThemes";

/** Tudo o que o cartão precisa mostrar. Serializável: pode ir para componentes do navegador. */
export type CardData = {
  slug: string; name: string; color: string; fg: string; logoUrl: string | null;
  theme: CardTheme; tagline: string | null; subtitle: string; verified: boolean;
  contacts: CardContact[]; couponCode: string | null; couponText: string | null;
  storeUrl: string; cardUrl: string;
};

/** Endereço público do site (para links e QR code). */
export async function siteUrl() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

/** "https://instagram.com/loja/" ou "loja" → "@loja". */
function igHandle(v: string) {
  const h = v.trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/^@/, "").split(/[/?#]/)[0];
  return h ? `@${h}` : "Instagram";
}

export async function loadCard(slug: string): Promise<CardData | null> {
  const store = await db.store.findUnique({ where: { slug }, include: { user: { select: { city: true, verification: { select: { status: true } } } } } });
  if (!store) return null;
  const base = await siteUrl();
  const segment = STORE_SEGMENTS.find((c) => c.slug === store.segment)?.name;
  const contacts = [
    store.cardPhone && { label: "Phone", value: store.cardPhone, href: `tel:${store.cardPhone.replace(/[^\d+]/g, "")}` },
    store.cardEmail && { label: "Email", value: store.cardEmail, href: `mailto:${store.cardEmail}` },
    store.website && { label: "Web", value: store.website.replace(/^https?:\/\//, "").replace(/\/$/, ""), href: externalUrl(store.website)! },
    store.instagram && { label: "Instagram", value: igHandle(store.instagram), href: externalUrl(store.instagram)! },
  ].filter(Boolean) as CardContact[];
  return {
    slug: store.slug, name: store.name, color: store.color, fg: store.darkText ? "#1c1b1a" : "#ffffff", logoUrl: store.logoUrl,
    theme: isCardTheme(store.cardTheme) ? store.cardTheme : "classic", tagline: store.cardTagline,
    subtitle: [segment ?? "Local store", store.user.city].filter(Boolean).join(" · "),
    verified: store.user.verification?.status === "APPROVED",
    contacts, couponCode: store.couponCode, couponText: store.couponText,
    storeUrl: `${base}/store/${store.slug}`, cardUrl: `${base}/store/${store.slug}/card`,
  };
}
