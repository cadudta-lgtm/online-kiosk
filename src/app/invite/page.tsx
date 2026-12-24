import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { AMBASSADOR_INVITES, newReferralCode } from "@/lib/promo";

export const dynamic = "force-dynamic";

/** Garante que a pessoa tenha um código de convite (cria na primeira visita). */
async function ensureCode(userId: string) {
  const user = await db.user.findUniqueOrThrow({ where: { id: userId }, select: { referralCode: true } });
  if (user.referralCode) return user.referralCode;
  for (let i = 0; i < 5; i++) {
    try {
      const u = await db.user.update({ where: { id: userId }, data: { referralCode: newReferralCode() } });
      return u.referralCode!;
    } catch { /* código repetido: tenta outro */ }
  }
  throw new Error("Could not create invite code");
}

export default async function InvitePage() {
  const userId = await currentUserId();
  if (!userId) redirect("/login?next=/invite");
  const code = await ensureCode(userId);
  const count = await db.user.count({ where: { referredById: userId } });
  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
  const link = `${origin}/r/${code}`;
  const ambassador = count >= AMBASSADOR_INVITES;
  const share = encodeURIComponent(`I'm buying and selling on Kiosk, New Zealand's local market. Join me: ${link}`);

  return (
    <div className="narrow">
      <section className="invite-hero">
        <span className="kicker kicker-light">Invite friends</span>
        <h1>Bring your people to Kiosk.</h1>
        <p>More neighbours means more deals near you. Invite {AMBASSADOR_INVITES} friends and earn the <b>Kiosk Ambassador</b> badge on your profile and store.</p>
      </section>
      <div className="box stack">
        <strong>Your invite link</strong>
        <input className="invite-link" readOnly value={link} aria-label="Your invite link" />
        <div className="cta-row">
          <a className="btn-accent" href={`https://wa.me/?text=${share}`} target="_blank" rel="noopener noreferrer">Share on WhatsApp</a>
          <a className="btn-line" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`} target="_blank" rel="noopener noreferrer">Share on Facebook</a>
          <a className="btn-line" href={`mailto:?subject=${encodeURIComponent("Join me on Kiosk")}&body=${share}`}>Email</a>
        </div>
      </div>
      <div className="box stack">
        <strong>Your progress</strong>
        <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={AMBASSADOR_INVITES} aria-valuenow={Math.min(count, AMBASSADOR_INVITES)}>
          <span style={{ width: `${Math.min(100, (count / AMBASSADOR_INVITES) * 100)}%` }} />
        </div>
        <span className="invite-count"><b>{count}</b> friend{count === 1 ? "" : "s"} joined{ambassador ? " · 🏅 You're a Kiosk Ambassador!" : ` · ${AMBASSADOR_INVITES - count} to go`}</span>
      </div>
    </div>
  );
}
