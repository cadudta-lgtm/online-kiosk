import type { Metadata } from "next";
import { db } from "@/lib/db";
import { siteUrl } from "@/lib/storeCard";
import { loadStore } from "../loadStore";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const store = await db.store.findUnique({ where: { slug }, select: { name: true, user: { select: { city: true } } } });
  if (!store) return {};
  const title = `${store.name}: prices${store.user.city ? `, ${store.user.city}` : ""}`;
  return { title, description: `Price list of ${store.name}, in New Zealand dollars.`, metadataBase: new URL(await siteUrl()), alternates: { canonical: `/store/${slug}/prices` } };
}

export default async function StorePricesPage({ params, searchParams }: Props) {
  return loadStore((await params).slug, await searchParams, "prices");
}
