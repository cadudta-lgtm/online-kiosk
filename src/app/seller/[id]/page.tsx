import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { AdGrid, withStore } from "@/components/AdCard";
import { CustomerReviews } from "@/components/ReviewList";

export const dynamic = "force-dynamic";

// Quem tem loja é levado para a página personalizada; os demais veem um perfil simples.
export default async function SellerPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { id } = await params;
  const sp = await searchParams;
  const seller = await db.user.findUnique({ where: { id }, include: { store: true } });
  if (!seller) notFound();
  if (seller.store) redirect(`/store/${seller.store.slug}`);
  const ads = await db.ad.findMany({ where: { sellerId: id, status: "ACTIVE" }, include: withStore, orderBy: { createdAt: "desc" } });
  return (
    <>
      <section className="box"><h1>{seller.name}</h1><p className="muted">On Kiosk since {seller.createdAt.getFullYear()}</p></section>
      <h2>Listings</h2>
      <AdGrid ads={ads} />
      <div className="box" style={{ marginTop: 32 }}>
        <CustomerReviews sellerId={id} basePath={`/seller/${id}`} searchParams={sp} />
      </div>
    </>
  );
}
