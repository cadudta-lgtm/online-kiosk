import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { AdGrid, withStore } from "@/components/AdCard";
import { ReviewList } from "@/components/ReviewList";

export const dynamic = "force-dynamic";

// Quem tem loja é levado para a página personalizada; os demais veem um perfil simples.
export default async function SellerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const seller = await db.user.findUnique({ where: { id }, include: { store: true } });
  if (!seller) notFound();
  if (seller.store) redirect(`/loja/${seller.store.slug}`);
  const ads = await db.ad.findMany({ where: { sellerId: id, status: "ACTIVE" }, include: withStore, orderBy: { createdAt: "desc" } });
  return (
    <>
      <section className="box"><h1>{seller.name}</h1><p className="muted">Na plataforma desde {seller.createdAt.getFullYear()}</p></section>
      <h2>Anúncios</h2>
      <AdGrid ads={ads} />
      <h2>Avaliações</h2>
      <ReviewList targetId={id} />
    </>
  );
}
