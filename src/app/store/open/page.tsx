import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { openStore } from "@/lib/actions";
import { STORE_SEGMENTS } from "@/lib/categories";
import { ActionForm } from "@/components/ActionForm";

export const dynamic = "force-dynamic";

// Pessoa física verificada que passa a vender como empresa/profissional: cria a página de loja.
export default async function OpenStorePage() {
  const userId = await currentUserId();
  if (!userId) redirect("/login?next=/store/open");
  const store = await db.store.findUnique({ where: { userId }, select: { slug: true } });
  if (store) redirect("/store/settings");
  const v = await db.sellerVerification.findUnique({ where: { userId }, select: { status: true } });
  if (v?.status !== "APPROVED") redirect("/seller/verify");
  return (
    <div className="narrow">
      <h1>Open a business store</h1>
      <p className="muted">For shops, trades and service providers. You get your own store page with your logo, colours, business card, QR code and services. Private sellers don&apos;t need one: your listings already show on your seller profile.</p>
      <ActionForm action={openStore} submit="Open my store" pendingLabel="Opening…">
        <label>Store / business name<input name="storeName" required maxLength={60} /></label>
        <label>Main category
          <select name="segment" defaultValue=""><option value="">Choose</option>{STORE_SEGMENTS.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
        </label>
        <small className="muted">If you sell as a business you must say so in your listings (Fair Trading Act). <Link href="/dashboard">Back to my dashboard</Link></small>
      </ActionForm>
    </div>
  );
}
