import "@/app/brand.css";
import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { reviewBrandAsset } from "@/lib/branding";

export const dynamic = "force-dynamic";

const SOURCE = { UPLOAD: "Uploaded by seller", EDITOR: "Made in Kiosk logo maker", CANVA: "Made in Canva" } as Record<string, string>;

export default async function AdminBranding() {
  if (!(await isAdmin())) redirect("/");
  const pending = await db.brandAsset.findMany({
    where: { status: "PENDING" },
    select: { id: true, kind: true, source: true, createdAt: true, store: { select: { name: true, slug: true, logoUrl: true, cardUrl: true, user: { select: { email: true } } } } },
    orderBy: { createdAt: "asc" },
  });
  return (
    <div className="narrow">
      <div className="row-between">
        <h1>Logos &amp; cards to approve ({pending.length})</h1>
        <Link href="/admin/verifications">Seller verifications →</Link>
      </div>
      <p className="muted">Approve only images that belong to the seller&apos;s own business: no other brands&apos; logos, no offensive content, no phone numbers or links to other marketplaces.</p>
      {pending.map((a) => {
        const current = a.kind === "LOGO" ? a.store.logoUrl : a.store.cardUrl;
        return (
          <div key={a.id} className="box stack">
            <strong>
              {a.kind === "LOGO" ? "Logo" : "Business card"} · <Link href={`/store/${a.store.slug}`} target="_blank">{a.store.name}</Link>{" "}
              <small className="muted">({a.store.user.email}) · {SOURCE[a.source] ?? a.source} · {a.createdAt.toLocaleString("en-NZ")}</small>
            </strong>
            <div className="brand-status">
              <div className={`brand-thumb ${a.kind === "CARD" ? "brand-thumb-card" : ""}`}>
                <a href={`/logo/${a.id}`} target="_blank"><img src={`/logo/${a.id}`} alt="New image" /></a>
                <small>New</small>
              </div>
              {current && (
                <div className={`brand-thumb ${a.kind === "CARD" ? "brand-thumb-card" : ""}`}>
                  <img src={current} alt="Current image" />
                  <small>Current</small>
                </div>
              )}
            </div>
            <div className="row">
              <form action={reviewBrandAsset.bind(null, a.id, true)}><button className="btn-accent wide">Approve and publish</button></form>
              <form action={reviewBrandAsset.bind(null, a.id, false)} className="row">
                <input name="notes" placeholder="Reason (shown to the seller)" aria-label="Reason for rejecting" />
                <button className="btn-dark">Reject</button>
              </form>
            </div>
          </div>
        );
      })}
      {pending.length === 0 && <p className="muted">All caught up.</p>}
    </div>
  );
}
