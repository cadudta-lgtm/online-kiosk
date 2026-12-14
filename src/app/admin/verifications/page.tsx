import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { reviewVerification } from "@/lib/actions";
import { AdminNav } from "../AdminNav";

export const dynamic = "force-dynamic";

// Arquivos novos ficam no armazenamento privado e abrem por /admin/doc (só admin). Links antigos (https) abrem direto.
const docLink = (p: string) => (/^https?:\/\//.test(p) ? p : `/admin/doc/${p}`);

export default async function AdminVerifications() {
  if (!(await isAdmin())) redirect("/");
  const pending = await db.sellerVerification.findMany({ where: { status: "PENDING" }, include: { user: true }, orderBy: { createdAt: "asc" } });
  return (
    <div className="narrow">
      <AdminNav active="verifications" />
      <div className="row-between">
        <h1>Pending verifications ({pending.length})</h1>
        <span className="row"><Link href="/admin/branding">Recent logos &amp; cards →</Link><Link href="/admin/reviews">Reported reviews →</Link></span>
      </div>
      {pending.map((v) => (
        <div key={v.id} className="box stack">
          <strong>{v.fullName} <small className="muted">({v.user.email})</small></strong>
          <span>{v.idType === "PASSPORT" ? "Passport" : "Driver licence"}: {v.document}{v.nzbn ? ` · NZBN ${v.nzbn}` : ""} · Mobile: {v.phone} · Date of birth: {v.birthDate.toLocaleDateString("en-NZ")}</span>
          <span>Address: {v.address}</span>
          <div className="row">
            <a href={docLink(v.docFrontUrl)} target="_blank" rel="noopener noreferrer">ID (front)</a>
            {v.docBackUrl && <a href={docLink(v.docBackUrl)} target="_blank" rel="noopener noreferrer">ID (back)</a>}
            <a href={docLink(v.selfieUrl)} target="_blank" rel="noopener noreferrer">Selfie</a>
          </div>
          <div className="row">
            <form action={reviewVerification.bind(null, v.id, true)}><button className="btn-accent wide">Approve</button></form>
            <form action={reviewVerification.bind(null, v.id, false)}><button className="btn-dark wide">Reject</button></form>
          </div>
        </div>
      ))}
    </div>
  );
}
