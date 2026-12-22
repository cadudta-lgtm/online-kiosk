import "@/app/brand.css";
import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { updateStore } from "@/lib/actions";
import { STORE_SEGMENTS, STORE_PALETTE } from "@/lib/categories";
import { ActionForm } from "@/components/ActionForm";
import { AddListingCta } from "@/components/AddListingCta";

export const dynamic = "force-dynamic";

const SOCIALS = [
  ["website", "Official website"], ["instagram", "Instagram"], ["facebook", "Facebook"], ["whatsapp", "WhatsApp (wa.me link)"],
  ["tiktok", "TikTok"], ["youtube", "YouTube"], ["linkedin", "LinkedIn"],
] as const;

export default async function StoreSettings() {
  const userId = await currentUserId();
  if (!userId) redirect("/login?next=/store/settings");
  const store = await db.store.findUnique({ where: { userId } });
  if (!store) redirect("/seller/verify");
  const [verification, adCount] = await Promise.all([
    db.sellerVerification.findUnique({ where: { userId } }),
    db.ad.count({ where: { sellerId: userId, status: "ACTIVE" } }),
  ]);
  const inPalette = (STORE_PALETTE as readonly string[]).includes(store.color);

  return (
    <div className="narrow">
      <div className="row-between">
        <h1>Customise my store</h1>
        <Link href={`/store/${store.slug}`}>View my store →</Link>
      </div>
      <AddListingCta status={verification?.status} count={adCount} />
      <Link href="/store/branding" className="box brand-cta">
        <span className="brand-cta-logo" style={{ background: store.color }}>{store.logoUrl ? <img src={store.logoUrl} alt="" /> : store.name.slice(0, 2).toUpperCase()}</span>
        <span><strong>Logo &amp; business card</strong><small className="muted">Upload your logo, create one here or in Canva, and get a shareable business card.</small></span>
        <span aria-hidden="true">→</span>
      </Link>
      <ActionForm action={updateStore} submit="Save changes">
        <label>Store name<input name="name" defaultValue={store.name} required /></label>
        <label>About you / your business<textarea name="description" rows={4} defaultValue={store.description ?? ""} /></label>
        <div className="row">
          <label>Main category
            <select name="segment" defaultValue={store.segment ?? ""}><option value="">None</option>{STORE_SEGMENTS.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
          </label>
        </div>
        <fieldset className="palette">
          <legend>Page colour: pick one of 30 colours…</legend>
          <div className="swatches">
            {STORE_PALETTE.map((hex) => (
              <label key={hex} className="swatch" style={{ background: hex }} title={hex}>
                <input type="radio" name="palette" value={hex} defaultChecked={store.color === hex} aria-label={`Colour ${hex}`} />
              </label>
            ))}
          </div>
          <div className="custom-color">
            <label className="inline"><input type="radio" name="palette" value="custom" defaultChecked={!inPalette} /> …or use the exact colour of your logo:</label>
            <input type="color" name="customColor" defaultValue={store.color} aria-label="Logo colour" />
          </div>
          <label className="inline"><input type="checkbox" name="darkText" defaultChecked={store.darkText} /> Use dark text (for light colours)</label>
        </fieldset>
        <strong>Store coupon (optional)</strong>
        <div className="row">
          <label>Coupon code<input name="couponCode" defaultValue={store.couponCode ?? ""} placeholder="SAVE10" maxLength={15} /></label>
          <label>What it gives<input name="couponText" defaultValue={store.couponText ?? ""} placeholder="10% off orders over $50" maxLength={80} /></label>
        </div>
        <strong>Social media and website</strong>
        {SOCIALS.map(([name, label]) => (
          <label key={name}>{label}<input name={name} defaultValue={store[name] ?? ""} placeholder="https://…" /></label>
        ))}
      </ActionForm>
    </div>
  );
}
