import type { Metadata } from "next";
import Link from "next/link";
import { auth, currentUserId } from "@/lib/auth";
import { db } from "@/lib/db";
import { findInvite, maskEmail, normEmail } from "@/lib/storeDrafts";
import { acceptStore, declineStore, switchAccountForClaim } from "@/lib/storeDraftActions";
import { ActionForm } from "@/components/ActionForm";
import { DraftPreview } from "@/app/admin/stores/DraftPreview";

export const dynamic = "force-dynamic";
// Link pessoal: fora do Google e sem enviar o endereço (com o token) a outros sites.
export const metadata: Metadata = { title: "Your store on Kiosk", robots: { index: false, follow: false }, referrer: "no-referrer" };

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="narrow claim">
      <div className="box stack">
        <h1>{title}</h1>
        {children}
      </div>
    </div>
  );
}

/** Página do convite: o dono da empresa revisa a loja que o Kiosk montou e aceita (ou recusa). */
export default async function ClaimStore({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (token === "declined")
    return <Notice title="Done: everything was deleted"><p>We deleted the store we prepared for you and won&rsquo;t contact you about it again. Thanks for letting us know.</p><Link href="/">Go to Kiosk</Link></Notice>;

  const inv = await findInvite(token);
  if (inv.error === "invalid")
    return <Notice title="This link isn't valid"><p>Please check you copied the whole link from the email, or ask the person who sent it for a new one.</p></Notice>;
  if (inv.error === "used")
    return <Notice title="This link was already used"><p>{inv.draft.status === "CLAIMED" ? "This store was already accepted. Sign in to manage it from your dashboard." : "This store is no longer available."}</p>{inv.draft.status === "CLAIMED" && <Link href="/dashboard" className="btn-accent">Go to my dashboard</Link>}</Notice>;
  if (inv.error === "expired")
    return <Notice title="This link has expired"><p>For your security, invite links only work for a limited time. Reply to the email you received and we&rsquo;ll send you a new one.</p></Notice>;

  const d = inv.draft!;
  const masked = maskEmail(d.ownerEmail);
  const userId = await currentUserId();
  const s = userId ? await auth() : null;
  const email = normEmail(s?.user?.email ?? "");
  const decline = (
    <form action={declineStore.bind(null, token)}>
      <button className="btn-link">No thanks, delete it</button>
      <small className="muted"> We&rsquo;ll delete everything we prepared and won&rsquo;t contact you again.</small>
    </form>
  );

  if (!userId)
    return (
      <Notice title={`Your ${d.name} store is ready`}>
        <p>The Kiosk team prepared a store page for <strong>{d.name}</strong>, as you agreed. It is <strong>private</strong>: nobody can see it until you accept it.</p>
        <p>To review it, sign in with Google using <strong>{masked}</strong> (the email this store was prepared for). If that email isn&rsquo;t a Gmail, you can create a free Google account with it at <a href="https://accounts.google.com/signup" target="_blank" rel="noopener noreferrer">accounts.google.com</a> (choose &ldquo;Use my current email address instead&rdquo;).</p>
        <Link href={`/login?next=${encodeURIComponent(`/claim/${token}`)}`} className="btn-accent">Sign in to review</Link>
        {decline}
      </Notice>
    );

  if (email !== d.ownerEmail)
    return (
      <Notice title="Wrong account">
        <p>This store was prepared for <strong>{masked}</strong>, but you&rsquo;re signed in as <strong>{email}</strong>. For security, only that email can open it.</p>
        <form action={switchAccountForClaim.bind(null, token)}><button className="btn-accent">Sign out and use another account</button></form>
      </Notice>
    );

  if (!s?.user?.emailConfirmed)
    return (
      <Notice title="Please sign in again">
        <p>We need Google to confirm that <strong>{email}</strong> is yours. Sign out and sign in again with Google.</p>
        <form action={switchAccountForClaim.bind(null, token)}><button className="btn-accent">Sign in again</button></form>
      </Notice>
    );

  const hasStore = !!(await db.store.findUnique({ where: { userId }, select: { id: true } }));
  return (
    <div className="claim">
      <div className="narrow">
        <span className="kicker">Private preview</span>
        <h1>Welcome! Here&rsquo;s your {d.name} store</h1>
        <p className="muted">Only you can see this page. Check everything below. After you accept, the store is yours: you can change anything from <em>Customise page</em>, and the Kiosk team no longer edits it.</p>
      </div>
      <DraftPreview d={d} />
      <div className="narrow">
        {hasStore ? (
          <p className="error">Your account already has a Kiosk store. Reply to the invite email and we&rsquo;ll move these details into it.</p>
        ) : (
          <ActionForm action={acceptStore.bind(null, token)} submit="Accept and publish" pendingLabel="Publishing…">
            <p><strong>What happens next</strong></p>
            <ul>
              <li>Your store page goes live on Kiosk, in your account.</li>
              <li>Your services stay hidden until you complete the quick <Link href="/seller-policy">seller verification</Link> (photo ID). It keeps scammers off Kiosk.</li>
              <li>Buyers talk to you in the Kiosk chat. Kiosk doesn&rsquo;t take payments or commissions.</li>
            </ul>
            <label className="inline"><input type="checkbox" name="agree" required /> <span>I own or am authorised to represent {d.name}, I&rsquo;m happy for this content to be published, and I accept the <Link href="/terms" target="_blank">Terms of use</Link> and <Link href="/privacy" target="_blank">Privacy policy</Link>.</span></label>
          </ActionForm>
        )}
        {decline}
      </div>
    </div>
  );
}
