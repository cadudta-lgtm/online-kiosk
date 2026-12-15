import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { AdForm } from "../../AdForm";

export const dynamic = "force-dynamic";

export default async function EditAdPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const userId = await currentUserId();
  if (!userId) redirect(`/login?next=/sell/${id}/edit`);
  const ad = await db.ad.findUnique({ where: { id } });
  if (!ad || ad.sellerId !== userId) notFound();
  const categories = await db.category.findMany({ orderBy: { name: "asc" } });
  const hasStore = !!(await db.store.findUnique({ where: { userId }, select: { id: true } }));
  return (
    <div className="narrow">
      <div className="row-between">
        <h1>Edit listing</h1>
        <Link href="/dashboard#listings">← Seller dashboard</Link>
      </div>
      <AdForm categories={categories} ad={ad} canSellServices={hasStore} />
    </div>
  );
}
