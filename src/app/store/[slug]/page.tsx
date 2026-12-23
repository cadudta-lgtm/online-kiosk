import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { sellerMetrics } from "@/lib/ranking";
import { AMBASSADOR_INVITES } from "@/lib/promo";
import { storefrontFor } from "@/lib/storefronts";
import { siteUrl } from "@/lib/storeCard";
import { StoreView } from "./StoreView";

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
  const { slug } = await params;
  const sp = await searchParams;
  const store = await db.store.findUnique({ where: { slug }, include: { user: { include: { verification: true } } } });
  if (!store) notFound();
  const me = await currentUserId();
  const [ads, metrics, invited] = await Promise.all([
    db.ad.findMany({ where: { sellerId: store.userId, status: "ACTIVE" }, orderBy: { createdAt: "desc" } }),
    sellerMetrics([store.userId]),
    db.user.count({ where: { referredById: store.userId } }),
  ]);
  return (
    <StoreView
      store={store}
      city={store.user.city}
      ads={ads}
      sp={sp}
      base={`/store/${store.slug}`}
      live={{
        userId: store.userId,
        owner: me === store.userId,
        verification: store.user.verification?.status,
        metrics: metrics.get(store.userId)!,
        ambassador: invited >= AMBASSADOR_INVITES,
      }}
    />
  );
}
