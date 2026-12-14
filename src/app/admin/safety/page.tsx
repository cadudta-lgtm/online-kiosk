import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { chatReasonLabel, flagLabel } from "@/lib/chatSafety";
import { dismissAlert, dismissReport, unblockUser } from "@/lib/safetyActions";
import { BlockForm } from "./BlockForm";
import { AdminNav } from "../AdminNav";
import { formatPrice } from "@/lib/format";
import { REFUSAL_ALERT, REFUSAL_WINDOW_DAYS, answers, dealState } from "@/lib/dealCheck";
import { reopenDealCheck, resolveDealCheck } from "@/lib/dealCheckActions";
import "@/components/DealCheck.css";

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

  // Kiosk Assistant: recibos com respostas diferentes (um disse Sim, o outro Não) e decisões recentes.
  const dealInclude = {
    ad: { select: { id: true, title: true } },
    buyer: { select: { name: true, email: true } },
    seller: { select: { name: true, email: true, store: { select: { name: true } } } },
  } as const;
  const [maybeDisputes, decided, refusalRows] = await Promise.all([
    db.deal.findMany({
      where: { resolution: null, OR: [{ buyerAnswer: "NO" }, { sellerAnswer: "NO" }] },
      include: dealInclude,
      orderBy: { createdAt: "asc" },
      take: 200,
    }),
    db.deal.findMany({ where: { resolution: { not: null } }, include: dealInclude, orderBy: { resolvedAt: "desc" }, take: 10 }),
    // Vendedores que recusam recibos: comprador disse Sim e o vendedor disse Não ou ficou em silêncio 7 dias.
    db.deal.findMany({
      where: { createdAt: { gte: new Date(now - REFUSAL_WINDOW_DAYS * day) }, buyerConfirmedAt: { not: null }, sellerConfirmedAt: null },
      select: { sellerId: true, buyerConfirmedAt: true, sellerConfirmedAt: true, buyerAnswer: true, sellerAnswer: true, buyerAnsweredAt: true, offerId: true, resolution: true, seller: { select: { name: true, email: true, store: { select: { name: true } } } } },
    }),
  ]);
  const disputes = maybeDisputes.filter((d) => dealState(d) === "DISPUTED");
  const refusers = [...refusalRows
    .filter((d) => { const st = dealState(d); return st === "DISPUTED" || st === "BUYER_VERIFIED"; })
    .reduce((m, d) => {
      const r = m.get(d.sellerId) ?? { seller: d.seller, no: 0, silent: 0 };
      if (answers(d).seller === "NO") r.no++; else r.silent++;
      return m.set(d.sellerId, r);
    }, new Map<string, { seller: (typeof refusalRows)[number]["seller"]; no: number; silent: number }>())]
    .map(([id, r]) => ({ id, ...r, total: r.no + r.silent }))
    .filter((r) => r.total >= REFUSAL_ALERT)
    .sort((a, b) => b.total - a.total);
  const sideText = (a: string | null, amount: number | null, note: string | null) =>
    `${a === "YES" ? "Yes, it happened" : a === "NO" ? "No, it didn't happen" : a === "NOT_YET" ? "Not yet" : "No answer"}${a === "YES" && amount ? ` · ${formatPrice(amount)}` : ""}${note ? ` · “${note}”` : ""}`;
  const blockedIds = new Set(blocked.map((b) => b.id));

  const stats = [
    { label: "Registered people", value: totalUsers, hint: `+${n(users7)} in the last 7 days · +${n(users30)} in 30 days` },
    { label: "Verified sellers", value: sellers, hint: "Approved seller verifications" },
    { label: "Open reports", value: reports.length, hint: "Conversations reported by users" },
    { label: "Scam alerts", value: alerts.length, hint: "Messages flagged automatically" },
    { label: "Blocked accounts", value: blocked.length, hint: "Can't log in or send messages" },
    { label: "Conversations", value: convs, hint: `${n(msgs7)} messages in the last 7 days` },
    { label: "Receipt disputes", value: disputes.length, hint: `${refusers.length} seller(s) often refuse receipts` },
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

      <section className="adm-section" aria-labelledby="sf-deals-title" id="sf-deals">
        <h2 id="sf-deals-title">Receipt disputes ({disputes.length})</h2>
        <p className="muted">The Kiosk Assistant asks the buyer and seller separately whether the deal happened, and each sees the other&apos;s answer. Here one said yes and the other said no. Read the chat, then decide. &ldquo;It didn&apos;t happen&rdquo; voids the receipt and takes down any review made from it.</p>
        {error === "dealnote" && <p className="error" role="alert">Write a short reason for your decision.</p>}
        {disputes.length === 0 && <p className="muted">No disputes. 🎉</p>}
        <div className="sf-list">
          {disputes.map((d) => (
            <article key={d.id} className="adm-panel sf-item">
              <div className="row-between">
                <strong>{d.ad.title} · {formatPrice(d.amountCents)}</strong>
                <Link href={`/receipt/${d.code}`} target="_blank" className="muted">{d.code}</Link>
              </div>
              <div className="dc-case-answers">
                <div><small className="muted">Buyer · {d.buyer.name} ({d.buyer.email})</small><br /><b>{sideText(answers(d).buyer, d.buyerAmountCents, d.buyerNote)}</b></div>
                <div><small className="muted">Seller · {d.seller.store?.name ?? d.seller.name} ({d.seller.email})</small><br /><b>{sideText(answers(d).seller, d.sellerAmountCents, d.sellerNote)}</b></div>
              </div>
              <div className="sf-actions">
                <Link href={`/admin/safety/${d.conversationId}`} className="btn-line">Read conversation</Link>
              </div>
              <form action={resolveDealCheck.bind(null, d.id)} className="dc-resolve">
                <input name="note" required maxLength={500} placeholder="Reason (shown to both people)" />
                <button name="decision" value="HAPPENED" className="btn-accent">It happened</button>
                <button name="decision" value="DID_NOT_HAPPEN" className="btn-line">It didn&apos;t happen</button>
              </form>
            </article>
          ))}
        </div>
        {refusers.length > 0 && (
          <>
            <h3>Sellers who often refuse receipts</h3>
            <p className="muted">{REFUSAL_ALERT} or more deals in the last {REFUSAL_WINDOW_DAYS} days where the buyer said yes and the seller said no or never answered.</p>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead><tr><th>Seller</th><th>Said no</th><th>Didn&apos;t answer</th><th>Total</th></tr></thead>
                <tbody>
                  {refusers.map((r) => (
                    <tr key={r.id}><td><b>{r.seller.store?.name ?? r.seller.name}</b><small className="muted adm-hint">{r.seller.email}</small></td><td>{r.no}</td><td>{r.silent}</td><td><b>{r.total}</b></td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
        {decided.length > 0 && (
          <details>
            <summary>Recent decisions ({decided.length})</summary>
            <ul className="dash-list">
              {decided.map((d) => (
                <li key={d.id} className="row-between">
                  <span><Link href={`/receipt/${d.code}`} target="_blank">{d.code}</Link> · {d.ad.title} · <b>{d.resolution === "HAPPENED" ? "It happened" : "It didn't happen"}</b> · <span className="muted">{d.resolutionNote}</span></span>
                  <form action={reopenDealCheck.bind(null, d.id)}><button className="btn-line sf-small">Reopen</button></form>
                </li>
              ))}
            </ul>
          </details>
        )}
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
