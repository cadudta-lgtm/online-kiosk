import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { sellerMetrics } from "@/lib/ranking";
import { AMBASSADOR_INVITES } from "@/lib/promo";
import { StoreView } from "./StoreView";

export const dynamic = "force-dynamic";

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
