import type { Metadata } from "next";
import { db } from "@/lib/db";
import { storefrontFor } from "@/lib/storefronts";
import { siteUrl } from "@/lib/storeCard";
import { loadStore } from "./loadStore";

export const dynamic = "force-dynamic";

/** Título e descrição para o Google e para o link compartilhado: nome, o que faz e cidade. */
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const store = await db.store.findUnique({ where: { slug }, select: { name: true, description: true, cardTagline: true, segment: true, logoUrl: true, user: { select: { city: true } } } });
  if (!store) return {};
  const what = store.cardTagline || storefrontFor(store.segment, slug).headline;
  const title = `${store.name}: ${what}${store.user.city ? `, ${store.user.city}` : ""}`;
  const description = (store.description || what).replace(/\s+/g, " ").slice(0, 160);
  const site = await siteUrl();
  return { title, description, metadataBase: new URL(site), alternates: { canonical: `/store/${slug}` }, openGraph: { title, description, ...(store.logoUrl ? { images: [store.logoUrl] } : {}) } };
}

export default async function StorePage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return loadStore((await params).slug, await searchParams);
}
