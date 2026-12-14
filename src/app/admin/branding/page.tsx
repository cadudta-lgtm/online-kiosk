import "@/app/brand.css";
import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { takeDownBrandAsset } from "@/lib/branding";
import { AdminNav } from "../AdminNav";

export const dynamic = "force-dynamic";

const SOURCE = { UPLOAD: "Uploaded by seller", EDITOR: "Made in Kiosk logo maker", CANVA: "Made in Canva" } as Record<string, string>;

/** Logos e cartões entram na loja na hora. Aqui o admin vê os mais recentes e tira do ar o que for impróprio. */
export default async function AdminBranding() {
  if (!(await isAdmin())) redirect("/");
  const recent = await db.brandAsset.findMany({
    select: { id: true, kind: true, source: true, status: true, notes: true, createdAt: true, store: { select: { name: true, slug: true, logoUrl: true, cardUrl: true, user: { select: { email: true } } } } },
    orderBy: { createdAt: "desc" },
    take: 60,
  });
  return (
    <div className="narrow">
      <AdminNav active="branding" />
      <div className="row-between">
        <h1>Recent logos &amp; cards</h1>
        <Link href="/admin/verifications">Seller verifications →</Link>
      </div>
      <p className="muted">Sellers publish their logo and business card straight away. Take one down if it uses another brand&apos;s logo, is offensive, or shows phone numbers or links to other marketplaces.</p>
      {recent.map((a) => {
        const url = `/logo/${a.id}`;
        const live = a.store.logoUrl === url || a.store.cardUrl === url;
        return (
          <div key={a.id} className="box stack">
            <strong>
              {a.kind === "LOGO" ? "Logo" : "Business card"} · <Link href={`/store/${a.store.slug}`} target="_blank">{a.store.name}</Link>{" "}
              <small className="muted">({a.store.user.email}) · {SOURCE[a.source] ?? a.source} · {a.createdAt.toLocaleString("en-NZ")}</small>
            </strong>
            <div className="brand-status">
              <div className={`brand-thumb ${a.kind === "CARD" ? "brand-thumb-card" : ""}`}>
                <a href={url} target="_blank"><img src={url} alt="" /></a>
                <small>{a.status === "REJECTED" ? `Taken down${a.notes ? `: ${a.notes}` : ""}` : live ? "Live" : "Replaced by a newer one"}</small>
              </div>
            </div>
            {a.status === "APPROVED" && (
              <form action={takeDownBrandAsset.bind(null, a.id)} className="row">
                <input name="notes" placeholder="Reason (shown to the seller)" aria-label="Reason for taking it down" />
                <button className="btn-dark">Take down</button>
              </form>
            )}
          </div>
        );
      })}
      {recent.length === 0 && <p className="muted">No logos yet.</p>}
    </div>
  );
}
