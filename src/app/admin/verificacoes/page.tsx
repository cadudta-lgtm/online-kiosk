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
      <h1>Verificações pendentes ({pending.length})</h1>
      {pending.map((v) => (
        <div key={v.id} className="box stack">
          <strong>{v.fullName} <small className="muted">({v.user.email})</small></strong>
          <span>Documento: {v.document} · Celular: {v.phone} · Nascimento: {v.birthDate.toLocaleDateString("pt-BR")}</span>
          <span>Endereço: {v.address}</span>
          <div className="row">
            <a href={v.docFrontUrl} target="_blank">Documento (frente)</a>
            <a href={v.docBackUrl} target="_blank">Documento (verso)</a>
            <a href={v.selfieUrl} target="_blank">Selfie</a>
          </div>
          <div className="row">
            <form action={reviewVerification.bind(null, v.id, true)}><button className="btn-accent wide">Aprovar</button></form>
            <form action={reviewVerification.bind(null, v.id, false)}><button className="btn-dark wide">Recusar</button></form>
          </div>
        </div>
      ))}
    </div>
  );
}
