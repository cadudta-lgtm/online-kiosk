import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { STATUS_LABEL, purgeStaleDrafts } from "@/lib/storeDrafts";
import { AdminNav } from "../AdminNav";

export const dynamic = "force-dynamic";


/** Lojas prontas para fornecedores: o admin monta, o dono aceita. */
export default async function AdminStores({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  if (!(await isAdmin())) redirect("/");
  const { deleted } = await searchParams;
  await purgeStaleDrafts();
  const drafts = await db.storeDraft.findMany({ orderBy: { updatedAt: "desc" }, take: 200 });
  const now = new Date();
  return (
    <div className="narrow">
      <AdminNav active="stores" />
      <div className="row-between">
        <h1>Business stores</h1>
        <Link href="/admin/stores/new" className="btn-accent">+ Create store for a business</Link>
      </div>
      <div className="box stack">
        <strong>How it works</strong>
        <ol className="steps-list">
          <li>Get the business&rsquo;s <strong>yes in writing</strong> first (for example, a reply to your email).</li>
          <li>Build their store here. It stays <strong>hidden</strong>: nobody can see it.</li>
          <li>Record their yes, then create a private link and email it to them.</li>
          <li>They sign in with Google using <strong>that email</strong>, review, and press <strong>Accept and publish</strong>. Only then is it public, in their own account.</li>
        </ol>
      </div>
      {deleted && <p className="ok" role="status">Draft deleted. Its content was removed.</p>}
      {drafts.length === 0 && <p className="muted">No business stores yet.</p>}
      <div className="stack">
        {drafts.map((d) => {
          const expired = d.status === "INVITED" && d.expiresAt && d.expiresAt < now;
          return (
            <Link key={d.id} href={`/admin/stores/${d.id}`} className="box row-between draft-row">
              <span className="stack" style={{ gap: 2 }}>
                <strong>{d.name}</strong>
                <small className="muted">{d.ownerEmail} · created {d.createdAt.toLocaleDateString("en-NZ")}</small>
              </span>
              <span className={`draft-status s-${d.status.toLowerCase()}`}>{expired ? "Link expired" : STATUS_LABEL[d.status]}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
