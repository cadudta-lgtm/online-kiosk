import "@/components/Reviews.css";
import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { keepReview, removeReview, restoreReview } from "@/lib/reviewActions";
import { reasonLabel } from "@/lib/reviews";
import { StarMeter } from "@/components/Stars";
import { AdminNav } from "../AdminNav";

export const dynamic = "force-dynamic";

/**
 * Denúncias de avaliações. Fair Trading Act (NZ): avaliação negativa e honesta NÃO pode ser removida
 * só por ser negativa. Remova apenas o que quebra as regras (falsa/paga, ofensiva, dados pessoais, spam).
 */
export default async function AdminReviews({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (!(await isAdmin())) redirect("/");
  const { error } = await searchParams;
  const [open, removed] = await Promise.all([
    db.review.findMany({
      where: { reports: { some: { status: "OPEN" } } },
      include: {
        author: { select: { name: true, email: true } },
        target: { select: { name: true, store: { select: { name: true, slug: true } } } },
        ad: { select: { id: true, title: true } },
        deal: { select: { code: true } },
        reports: { where: { status: "OPEN" }, include: { reporter: { select: { name: true, email: true } } }, orderBy: { createdAt: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    }),
    db.review.findMany({
      where: { removedAt: { not: null } },
      select: { id: true, title: true, rating: true, removedAt: true, removedReason: true, target: { select: { name: true } } },
      orderBy: { removedAt: "desc" },
      take: 30,
    }),
  ]);

  return (
    <div className="narrow">
      <AdminNav active="reviews" />
      <div className="row-between">
        <h1>Reported reviews ({open.length})</h1>
        <Link href="/admin/verifications">Seller verifications →</Link>
      </div>
      <p className="review-rules">
        <b>Before removing:</b> under the Fair Trading Act, Kiosk must not hide honest negative reviews. Keep a review if it describes a real
        experience, even if the seller disagrees (they can reply publicly). Remove only reviews that are fake or paid for, abusive, share
        personal details, are spam, or are about a different seller. Write the reason: the author sees it.
      </p>
      {error === "reason" && <p className="error" role="alert">Write a reason before removing a review.</p>}

      {open.map((r) => (
        <div key={r.id} className="box admin-review">
          <strong>
            <StarMeter value={r.rating} /> {r.title ?? "(no headline)"}
          </strong>
          <small className="muted">
            By {r.author.name} ({r.author.email}) about{" "}
            {r.target.store ? <Link href={`/store/${r.target.store.slug}#review-${r.id}`} target="_blank">{r.target.store.name}</Link> : r.target.name}
            {" "}· <Link href={`/listing/${r.ad.id}`} target="_blank">{r.ad.title}</Link> · receipt <Link href={`/receipt/${r.deal.code}`} target="_blank">{r.deal.code}</Link>
            {" "}· {r.createdAt.toLocaleDateString("en-NZ")}
          </small>
          {r.comment && <blockquote>{r.comment}</blockquote>}
          {r.photos.length > 0 && (
            <div className="cr-review-photos">{r.photos.map((p) => <a key={p} href={p} target="_blank"><img src={p} alt="" /></a>)}</div>
          )}
          <strong>{r.reports.length} {r.reports.length === 1 ? "report" : "reports"}</strong>
          <ul className="admin-reports">
            {r.reports.map((rep) => (
              <li key={rep.id}>
                <b>{reasonLabel(rep.reason)}</b> · {rep.reporter.name} ({rep.reporter.email}){rep.details ? `: “${rep.details}”` : ""}
              </li>
            ))}
          </ul>
          <div className="row">
            <form action={keepReview.bind(null, r.id)}><button className="btn-accent">Keep review</button></form>
            <form action={removeReview.bind(null, r.id)} className="row">
              <input name="reason" required placeholder="Reason (shown to the author)" aria-label="Reason for removing the review" />
              <button className="btn-dark">Remove review</button>
            </form>
          </div>
        </div>
      ))}
      {open.length === 0 && <p className="muted">No open reports. 🎉</p>}

      {removed.length > 0 && (
        <>
          <h2>Recently removed</h2>
          {removed.map((r) => (
            <div key={r.id} className="box row-between">
              <span>
                <StarMeter value={r.rating} /> {r.title ?? "(no headline)"} <small className="muted">· about {r.target.name} · removed {r.removedAt!.toLocaleDateString("en-NZ")}: {r.removedReason}</small>
              </span>
              <form action={restoreReview.bind(null, r.id)}><button className="btn-line">Restore</button></form>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
