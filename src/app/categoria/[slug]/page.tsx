import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { AdGrid, withStore } from "@/components/AdCard";

export const dynamic = "force-dynamic";

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await db.category.findUnique({ where: { slug } });
  if (!category) notFound();
  const ads = await db.ad.findMany({ where: { categoryId: category.id, status: "ACTIVE" }, include: withStore, orderBy: { createdAt: "desc" }, take: 60 });
  return (
    <>
      <h1>{category.name}</h1>
      <AdGrid ads={ads} />
    </>
  );
}
