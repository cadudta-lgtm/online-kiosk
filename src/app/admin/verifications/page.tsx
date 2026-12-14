import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { reviewVerification } from "@/lib/actions";

export const dynamic = "force-dynamic";

export default async function AdminVerifications() {
  if (!(await isAdmin())) redirect("/");
  const pending = await db.sellerVerification.findMany({ where: { status: "PENDING" }, include: { user: true }, orderBy: { createdAt: "asc" } });
  return (
    <div className="narrow">
      <div className="row-between">
        <h1>Pending verifications ({pending.length})</h1>
        <Link href="/admin/branding">Logos &amp; cards to approve →</Link>
      </div>
      {pending.map((v) => (
        <div key={v.id} className="box stack">
          <strong>{v.fullName} <small className="muted">({v.user.email})</small></strong>
          <span>{v.idType === "PASSPORT" ? "Passport" : "Driver licence"}: {v.document}{v.nzbn ? ` · NZBN ${v.nzbn}` : ""} · Mobile: {v.phone} · Date of birth: {v.birthDate.toLocaleDateString("en-NZ")}</span>
          <span>Address: {v.address}</span>
          <div className="row">
            <a href={v.docFrontUrl} target="_blank">ID (front)</a>
            <a href={v.docBackUrl} target="_blank">ID (back)</a>
            <a href={v.selfieUrl} target="_blank">Selfie</a>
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
