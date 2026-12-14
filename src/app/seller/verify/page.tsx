import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { submitVerification } from "@/lib/actions";
import { CATEGORIES } from "@/lib/categories";
import { ActionForm } from "@/components/ActionForm";
import { SingleUpload } from "@/components/PhotoUpload";

export const dynamic = "force-dynamic";

export default async function VerificationPage() {
  const userId = await currentUserId();
  if (!userId) redirect("/login?next=/seller/verify");
  const v = await db.sellerVerification.findUnique({ where: { userId } });

  if (v?.status === "APPROVED")
    return (
      <div className="narrow box stack">
        <h1>You're a verified seller ✓</h1>
        <p className="muted">Your badge shows on your listings and your store.</p>
        <div className="row"><Link href="/sell" className="btn-accent">Create a listing</Link><Link href="/store/settings" className="btn-dark">Customise my store</Link></div>
      </div>
    );
  if (v?.status === "PENDING")
    return <div className="narrow box"><h1>Verification in review</h1><p className="muted">We've received your details. Reviews take up to 1 business day.</p></div>;

  return (
    <div className="narrow">
      <h1>Become a seller: identity check</h1>
      <p className="muted">Every seller goes through this check before listing. It earns you the “Verified seller” badge and gives buyers peace of mind. Your address and documents are never shown on the site.</p>
      {v?.status === "REJECTED" && <p className="error">Your previous application wasn't approved{v.notes ? `: ${v.notes}` : ""}. Please fix it and send it again.</p>}
      <ActionForm action={submitVerification} submit="Submit for review" pendingLabel="Submitting…">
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
            <select name="segment" defaultValue=""><option value="">Choose</option>{CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
          </label>
        </div>
        <label>Full address<input name="address" required placeholder="e.g. 12 Queen Street, Auckland Central, Auckland 1010" /></label>
        {/* Fotos vão para o armazenamento privado: só o admin vê (ver src/lib/storage.ts). */}
        <SingleUpload name="docFrontUrl" label="Photo ID – front" hint="Place your ID on a dark surface, all 4 corners visible, no glare." />
        <SingleUpload name="docBackUrl" label="Photo ID – back" hint="For a passport, take a photo of the photo page again." />
        <SingleUpload name="selfieUrl" label="Selfie holding your ID" hint="Your face and the ID must both be clear." selfie />
        <label>Store / brand name<input name="storeName" required /></label>
        <small className="muted">By submitting you confirm you are 18 or older, that these details and documents are true and your own, and you agree to the <Link href="/seller-policy">Seller verification policy</Link>, the <Link href="/terms">Terms of use</Link> and the <Link href="/prohibited-items">Prohibited items</Link> list. If you sell as a business or regularly resell, you must say so in your listings (Fair Trading Act).</small>
      </ActionForm>
    </div>
  );
}
