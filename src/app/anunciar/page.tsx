import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { AdForm } from "./AdForm";

export const dynamic = "force-dynamic";

export default async function NewAdPage() {
  const userId = await currentUserId();
  if (!userId) redirect("/entrar?next=/anunciar");
  const v = await db.sellerVerification.findUnique({ where: { userId } });
  if (v?.status !== "APPROVED") redirect("/vender/verificacao");
  const categories = await db.category.findMany({ orderBy: { name: "asc" } });
  return (
    <div className="narrow">
      <h1>Criar anúncio</h1>
      <p className="muted">Anunciar é grátis. Os interessados vão falar com você pelo chat do Kiosk.</p>
      <AdForm categories={categories} />
    </div>
  );
}
