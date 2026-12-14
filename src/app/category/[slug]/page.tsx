import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { AdGrid, withStore } from "@/components/AdCard";
import { sortPromoted } from "@/lib/promo";
import { savedIds } from "@/lib/saved";

export const dynamic = "force-dynamic";

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug === "vehicles") redirect("/vehicles");
  const category = await db.category.findUnique({ where: { slug } });
  if (!category) notFound();
  const [found, saved] = await Promise.all([db.ad.findMany({ where: { categoryId: category.id, status: "ACTIVE" }, include: withStore, orderBy: { createdAt: "desc" }, take: 60 }), savedIds()]);
  const ads = sortPromoted(found);
  return (
    <>
      <h1>{category.name}</h1>
      <AdGrid ads={ads} saved={saved} back={`/category/${slug}`} />
    </>
  );
}
