import Link from "next/link";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { STORE_SEGMENTS } from "@/lib/categories";
import { CONSENT_METHODS, MAX_SERVICES, STATUS_LABEL, previewToken, readHistory, readServices } from "@/lib/storeDrafts";
import { deleteDraft, recordConsent, revokeInvite, setPreview } from "@/lib/storeDraftActions";
import { ActionForm } from "@/components/ActionForm";
import { AdminNav } from "../../AdminNav";
import { StoreDraftForm } from "../StoreDraftForm";
import { InvitePanel } from "../InvitePanel";
import { DraftPreview } from "../DraftPreview";
import { CopyLink } from "../CopyLink";

export const dynamic = "force-dynamic";

const fmt = (d: Date) => d.toLocaleString("en-NZ", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Pacific/Auckland" });

export default async function AdminStoreDraft({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  if (!(await isAdmin())) redirect("/");
  const { id } = await params;
  const { created } = await searchParams;
  const d = await db.storeDraft.findUnique({ where: { id } });
  if (!d) notFound();
  const [categories, store] = await Promise.all([
    db.category.findMany({ where: { slug: { not: "vehicles" } }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
    d.storeId ? db.store.findUnique({ where: { id: d.storeId }, select: { slug: true } }) : null,
  ]);
  const editable = d.status === "DRAFT" || d.status === "INVITED";
  const expired = d.status === "INVITED" && !!d.expiresAt && d.expiresAt < new Date();
  let previewLink = "";
  if (editable && d.previewKey) {
    const h = await headers();
    const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
    previewLink = `${h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https")}://${host}/preview/${previewToken(d.id, d.previewKey)}`;
  }
  const history = readHistory(d.history).reverse();

  return (
    <div className="narrow">
      <AdminNav active="stores" />
      <p><Link href="/admin/stores">← All business stores</Link></p>
      <div className="row-between">
        <h1>{d.name}</h1>
        <span className={`draft-status s-${d.status.toLowerCase()}`}>{expired ? "Link expired" : STATUS_LABEL[d.status]}</span>
      </div>
      {created && <p className="ok" role="status">Draft created. It&rsquo;s hidden: nobody can see it. Now record their yes (step 2) and create the link (step 3).</p>}
      {d.status === "CLAIMED" && (
        <p className="ok">Accepted by {d.ownerEmail} on {fmt(d.claimedAt!)}. The store now belongs to their account{store ? <>: <Link href={`/store/${store.slug}`}>view it</Link></> : ""}. You can no longer edit it.</p>
      )}

      {editable && (
        <>
          <details className="box" open={!!created || d.status === "DRAFT"}>
            <summary><strong>Preview (only you see this)</strong></summary>
            {previewLink ? (
              <>
                <p className="muted small">This is the page exactly as your client and their customers will see it. <a href={previewLink} target="_blank" rel="noopener noreferrer"><strong>Open it full size</strong></a> or <a href={`${previewLink}/kiosk`} target="_blank" rel="noopener noreferrer"><strong>see their ads on Kiosk, next to other sellers</strong></a>.</p>
                <iframe className="draft-frame" src={previewLink} title={`Preview of ${d.name}`} loading="lazy" />
              </>
            ) : <DraftPreview d={d} />}
          </details>

          <div className="box stack">
            <strong>Client preview link</strong>
            <p className="muted small">Your client sees their own page and, from the bar at the top, their ads on Kiosk next to other sellers. Visitors, search and Google never see them. No sign-in needed, and it updates every time you save. Anyone with the link can open it, so send it only to the client.</p>
            {previewLink ? (
              <>
                <CopyLink link={previewLink} />
                <form action={setPreview.bind(null, d.id, false)}><button className="btn-link">Turn off this link</button></form>
              </>
            ) : (
              <form action={setPreview.bind(null, d.id, true)}><button className="btn-accent">Create preview link</button></form>
            )}
          </div>

          <h2>1. Store details</h2>
          <StoreDraftForm
            draft={d}
            services={readServices(d.services)}
            segments={STORE_SEGMENTS.filter((c) => c.slug !== "vehicles").map(({ slug, name }) => ({ slug, name }))}
            categories={categories}
            maxServices={MAX_SERVICES}
            servicesCategoryId={categories.find((c) => c.name === "Services")?.id}
          />

          <h2>2. Their yes, in writing</h2>
          <p className="muted small">New Zealand&rsquo;s anti-spam law (Unsolicited Electronic Messages Act 2007) only lets us email the invite after the business agreed. Keep their message saved.</p>
          {d.consentAt && (
            <p className="ok">Recorded: {CONSENT_METHODS[d.consentMethod as keyof typeof CONSENT_METHODS] ?? d.consentMethod} on {d.consentAt.toLocaleDateString("en-NZ")}. “{d.consentNote}”</p>
          )}
          <ActionForm action={recordConsent.bind(null, d.id)} submit={d.consentAt ? "Update their yes" : "Save their yes"}>
            <div className="row">
              <label>How did they say yes?
                <select name="consentMethod" defaultValue={d.consentMethod ?? "EMAIL"}>{Object.entries(CONSENT_METHODS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
              </label>
              <label>Date<input type="date" name="consentAt" defaultValue={(d.consentAt ?? new Date()).toISOString().slice(0, 10)} required /></label>
            </div>
            <label>Details<textarea name="consentNote" rows={2} defaultValue={d.consentNote ?? ""} placeholder="e.g. Sarah (owner) replied 'Yes please' to my email of 12 Dec; saved in my Gmail." required /></label>
            <label className="inline"><input type="checkbox" name="confirm" required /> <span>I have their yes in writing and they sent me the logo, photos and text used here (or agreed to them).</span></label>
          </ActionForm>

          <h2>3. Invite link</h2>
          {d.status === "INVITED" && d.expiresAt && (
            <p className={expired ? "error" : "muted"}>
              {expired ? "The link expired on " : "A link was sent on "}{expired ? fmt(d.expiresAt) : `${fmt(d.invitedAt!)}. It works until ${fmt(d.expiresAt)}`}.
            </p>
          )}
          <InvitePanel id={d.id} hasLink={d.status === "INVITED"} canInvite={!!d.consentAt} />
          {d.status === "INVITED" && (
            <form action={revokeInvite.bind(null, d.id)}><button className="btn-dark">Cancel the link (store stays hidden)</button></form>
          )}

          <h2>Delete</h2>
          <form action={deleteDraft.bind(null, d.id)} className="row">
            <button className="btn-dark">Delete this draft and its content</button>
          </form>
        </>
      )}

      <h2>Record</h2>
      <p className="muted small">Created by {d.createdBy} on {fmt(d.createdAt)}. Owner email: {d.ownerEmail}.</p>
      <ul className="draft-history">
        {history.map((h, i) => <li key={i}><time>{fmt(new Date(h.at))}</time> <strong>{h.by}</strong>: {h.action}</li>)}
      </ul>
    </div>
  );
}
