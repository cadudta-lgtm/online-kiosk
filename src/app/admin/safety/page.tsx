import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { chatReasonLabel, flagLabel } from "@/lib/chatSafety";
import { dismissAlert, dismissReport, unblockUser } from "@/lib/safetyActions";
import { BlockForm } from "./BlockForm";
import { AdminNav } from "../AdminNav";

export const dynamic = "force-dynamic";

const day = 24 * 60 * 60 * 1000;
const when = (d: Date) => d.toLocaleString("en-NZ", { timeZone: "Pacific/Auckland", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const n = (x: number) => x.toLocaleString("en-NZ");

/**
 * Segurança do chat. O admin só lê conversas que alguém denunciou ou que o detector automático marcou
 * (a Privacy Policy avisa isso). Bloquear: a pessoa não entra mais, não manda mensagens e os anúncios são pausados.
 */
export default async function AdminSafety({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (!(await isAdmin())) redirect("/");
  const { error } = await searchParams;
  const now = Date.now();
  const [totalUsers, users7, users30, sellers, convs, msgs7, reports, alerts, blocked] = await Promise.all([
    db.user.count(),
    db.user.count({ where: { createdAt: { gte: new Date(now - 7 * day) } } }),
    db.user.count({ where: { createdAt: { gte: new Date(now - 30 * day) } } }),
    db.sellerVerification.count({ where: { status: "APPROVED" } }),
    db.conversation.count(),
    db.message.count({ where: { createdAt: { gte: new Date(now - 7 * day) } } }),
    db.chatReport.findMany({
      where: { status: "OPEN" },
      include: {
        reporter: { select: { id: true, name: true, email: true } },
        reported: { select: { id: true, name: true, email: true, blockedAt: true } },
        conversation: { select: { id: true, ad: { select: { id: true, title: true } }, _count: { select: { messages: true } } } },
      },
      orderBy: { createdAt: "asc" },
    }),
    db.safetyAlert.findMany({
      where: { status: "OPEN" },
      include: {
        sender: { select: { id: true, name: true, email: true, blockedAt: true } },
        message: { select: { body: true } },
        conversation: { select: { id: true, ad: { select: { title: true } } } },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    db.user.findMany({ where: { blockedAt: { not: null } }, select: { id: true, name: true, email: true, blockedAt: true, blockedReason: true }, orderBy: { blockedAt: "desc" } }),
  ]);
  const blockedIds = new Set(blocked.map((b) => b.id));

  const stats = [
    { label: "Registered people", value: totalUsers, hint: `+${n(users7)} in the last 7 days · +${n(users30)} in 30 days` },
    { label: "Verified sellers", value: sellers, hint: "Approved seller verifications" },
    { label: "Open reports", value: reports.length, hint: "Conversations reported by users" },
    { label: "Scam alerts", value: alerts.length, hint: "Messages flagged automatically" },
    { label: "Blocked accounts", value: blocked.length, hint: "Can't log in or send messages" },
    { label: "Conversations", value: convs, hint: `${n(msgs7)} messages in the last 7 days` },
  ];

  return (
    <div className="adm">
      <AdminNav active="safety" />
      <div className="adm-head">
        <div>
          <h1>Chat safety</h1>
          <p className="muted">Every message is checked automatically. You can read a conversation only when someone reported it or a scam alert was raised.</p>
        </div>
      </div>
      {error === "reason" && <p className="error" role="alert">Write a reason before blocking someone.</p>}

      <section className="adm-section" aria-label="Summary">
        <div className="adm-grid">
          {stats.map((s) => (
            <div key={s.label} className="adm-card">
              <span className="adm-label">{s.label}</span>
              <strong className="adm-value">{n(s.value)}</strong>
              <small className="muted adm-hint">{s.hint}</small>
            </div>
          ))}
        </div>
      </section>

      <section className="adm-section" aria-labelledby="sf-reports">
        <h2 id="sf-reports">Reported conversations ({reports.length})</h2>
        {reports.length === 0 && <p className="muted">No open reports. 🎉</p>}
        <div className="sf-list">
          {reports.map((r) => (
            <article key={r.id} className="adm-panel sf-item">
              <div className="row-between">
                <strong className="sf-reason">{chatReasonLabel(r.reason)}</strong>
                <span className="muted">{when(r.createdAt)}</span>
              </div>
              <p className="sf-who">
                <b>{r.reporter.name}</b> <small className="muted">({r.reporter.email})</small> reported{" "}
                <b>{r.reported.name}</b> <small className="muted">({r.reported.email})</small>
                {r.reported.blockedAt && <span className="sf-chip sf-chip-dark">Blocked</span>}
              </p>
              <p className="muted">About <Link href={`/listing/${r.conversation.ad.id}`} target="_blank">{r.conversation.ad.title}</Link> · {r.conversation._count.messages} messages</p>
              {r.details && <blockquote className="sf-quote">{r.details}</blockquote>}
              <div className="sf-actions">
                <Link href={`/admin/safety/${r.conversation.id}`} className="btn-accent">Read conversation</Link>
                <form action={dismissReport.bind(null, r.id)}><input type="hidden" name="back" value="/admin/safety" /><button className="btn-line">Nothing wrong</button></form>
                {!r.reported.blockedAt && <BlockForm userId={r.reported.id} name={r.reported.name} />}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="adm-section" aria-labelledby="sf-alerts">
        <h2 id="sf-alerts">Automatic scam alerts ({alerts.length})</h2>
        <p className="muted">Messages that mention paying outside Kiosk, links to other websites, or moving to WhatsApp, phone or email. The person who received it also sees a warning. Many are harmless: check the conversation before acting.</p>
        {alerts.length === 0 && <p className="muted">No open alerts.</p>}
        <div className="adm-table-wrap">
          {alerts.length > 0 && (
            <table className="adm-table sf-table">
              <thead><tr><th>When</th><th>Sender</th><th>Message</th><th>Signals</th><th></th></tr></thead>
              <tbody>
                {alerts.map((a) => (
                  <tr key={a.id}>
                    <td className="muted">{when(a.createdAt)}</td>
                    <td><b>{a.sender.name}</b>{blockedIds.has(a.sender.id) && <span className="sf-chip sf-chip-dark">Blocked</span>}<small className="muted adm-hint">{a.sender.email}</small></td>
                    <td className="sf-msg">“{a.message.body.length > 160 ? a.message.body.slice(0, 160) + "…" : a.message.body}”<small className="muted adm-hint">About {a.conversation.ad.title}</small></td>
                    <td>{a.flags.map((f) => <span key={f} className={`sf-chip sf-${f}`}>{flagLabel(f)}</span>)}</td>
                    <td className="sf-row-actions">
                      <Link href={`/admin/safety/${a.conversation.id}#m-${a.messageId}`}>Read</Link>
                      <form action={dismissAlert.bind(null, a.id)}><input type="hidden" name="back" value="/admin/safety" /><button className="btn-line sf-small">Looks fine</button></form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <section className="adm-section" aria-labelledby="sf-blocked">
        <h2 id="sf-blocked">Blocked accounts ({blocked.length})</h2>
        {blocked.length === 0 && <p className="muted">Nobody is blocked.</p>}
        {blocked.map((b) => (
          <div key={b.id} className="adm-panel row-between sf-blocked">
            <span><b>{b.name}</b> <small className="muted">({b.email}) · blocked {when(b.blockedAt!)}: {b.blockedReason}</small></span>
            <form action={unblockUser.bind(null, b.id)}><input type="hidden" name="back" value="/admin/safety" /><button className="btn-line">Unblock</button></form>
          </div>
        ))}
        {blocked.length > 0 && <p className="muted">Unblocked accounts can log in again. Their listings stay paused until they reactivate them in their dashboard.</p>}
      </section>
    </div>
  );
}
