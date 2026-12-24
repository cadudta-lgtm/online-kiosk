import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { AdForm } from "./AdForm";

export const dynamic = "force-dynamic";

export default async function NewAdPage() {
  const userId = await currentUserId();
  if (!userId) redirect("/login?next=/sell");
  const v = await db.sellerVerification.findUnique({ where: { userId } });
  if (v?.status !== "APPROVED") redirect("/seller/verify");
  const hasStore = !!(await db.store.findUnique({ where: { userId }, select: { id: true } }));
  const categories = await db.category.findMany({ where: { slug: { not: "vehicles" } }, orderBy: { name: "asc" } });
  return (
    <div className="narrow">
      <h1>Create a listing</h1>
      <p className="muted">Listing is free. Interested buyers will message you through the Kiosk chat.</p>
      <Link href="/vehicles/sell" className="box sell-vehicle-cta">
        <b>Selling a car, ute or van?</b>
        <span className="muted">Use the vehicle form: plate, specs and a free vehicle check for buyers. →</span>
      </Link>
      <AdForm categories={categories} canSellServices={hasStore} />
    </div>
  );
}
