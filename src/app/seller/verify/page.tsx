import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { submitVerification } from "@/lib/actions";
import { STORE_SEGMENTS } from "@/lib/categories";
import { ActionForm } from "@/components/ActionForm";
import { IdUploads } from "@/components/PhotoUpload";

export const dynamic = "force-dynamic";

export default async function VerificationPage({ searchParams }: { searchParams: Promise<{ store?: string }> }) {
  const userId = await currentUserId();
  if (!userId) redirect("/login?next=/seller/verify");
  const v = await db.sellerVerification.findUnique({ where: { userId } });
  const { store: storeParam } = await searchParams;
  const store = await db.store.findUnique({ where: { userId }, select: { name: true, slug: true, segment: true } });

  if (v?.status === "APPROVED")
    return (
      <div className="narrow box stack">
        <h1>You're a verified seller ✓</h1>
        <p className="muted">Your badge shows on your listings{store ? " and your store" : " and your seller profile"}.</p>
        <div className="row">
          <Link href="/sell" className="btn-accent">Create a listing</Link>
          {store ? <Link href="/store/settings" className="btn-dark">Customise my store</Link> : <Link href="/dashboard" className="btn-dark">My seller dashboard</Link>}
        </div>
        {!store && <p className="muted">Selling as a business or offering services? <Link href="/store/open">Open a business store page</Link>.</p>}
      </div>
    );
  if (v?.status === "PENDING")
    return <div className="narrow box"><h1>Verification in review</h1><p className="muted">We've received your details. Reviews take up to 1 business day.</p></div>;

  return (
    <div className="narrow">
      {storeParam === "ready" && store && (
        <p className="ok" role="status">Your <Link href={`/store/${store.slug}`}>{store.name} store</Link> is live. One last step: verify your identity below and your services will appear on Kiosk as soon as it&apos;s approved.</p>
      )}
      <h1>Become a seller: identity check</h1>
      <p className="muted">Every seller goes through this check before listing. It earns you the “Verified seller” badge and gives buyers peace of mind. Your address and documents are never shown on the site.</p>
      {v?.status === "REJECTED" && <p className="error">Your previous application wasn't approved{v.notes ? `: ${v.notes}` : ""}. Please fix it and send it again.</p>}
      <ActionForm action={submitVerification} submit="Submit for review" pendingLabel="Submitting…">
        <fieldset className="stack">
          <legend>How will you sell on Kiosk?</legend>
          <label className="inline"><input type="radio" name="sellerType" value="PRIVATE" defaultChecked={!store} /> <span><b>Private seller</b>: selling my own things. I manage my listings from my seller dashboard and they show on a simple seller profile.</span></label>
          <label className="inline"><input type="radio" name="sellerType" value="BUSINESS" defaultChecked={!!store} /> <span><b>Business or professional</b>: a shop, trade or service provider. I get my own store page with logo, business card and services.</span></label>
        </fieldset>
        <label>Full legal name<input name="fullName" required /></label>
        <div className="row">
          <label>Photo ID
            <select name="idType" required defaultValue=""><option value="" disabled>Choose</option><option value="DRIVER_LICENCE">NZ Driver Licence</option><option value="PASSPORT">Passport</option></select>
          </label>
          <label>ID number<input name="document" required placeholder="e.g. AB123456" /></label>
        </div>
        <div className="row">
          <label>NZ mobile number<input name="phone" required inputMode="tel" placeholder="021 123 4567" /></label>
          <label>NZBN (if selling as a business)<input name="nzbn" inputMode="numeric" placeholder="9429..." /></label>
        </div>
        <div className="row">
          <label>Date of birth<input name="birthDate" type="date" required /></label>
          <label>Main category
            <select name="segment" defaultValue={store?.segment ?? ""}><option value="">Choose</option>{STORE_SEGMENTS.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
          </label>
        </div>
        <label>Full address<input name="address" required placeholder="e.g. 12 Queen Street, Auckland Central, Auckland 1010" /></label>
        {/* Fotos vão para o armazenamento privado: só o admin vê (ver src/lib/storage.ts). */}
        <IdUploads />
        <label>Store / business name (business or professional only)<input name="storeName" defaultValue={store?.name} placeholder="Leave blank if you're a private seller" /></label>
        <small className="muted">By submitting you confirm you are 18 or older, that these details and documents are true and your own, and you agree to the <Link href="/seller-policy">Seller verification policy</Link>, the <Link href="/terms">Terms of use</Link> and the <Link href="/prohibited-items">Prohibited items</Link> list. If you sell as a business or regularly resell, you must say so in your listings (Fair Trading Act).</small>
      </ActionForm>
    </div>
  );
}
