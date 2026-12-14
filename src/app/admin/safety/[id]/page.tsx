import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { chatReasonLabel, flagLabel } from "@/lib/chatSafety";
import { closeConversationCase, dismissReport, unblockUser } from "@/lib/safetyActions";
import { formatPrice } from "@/lib/format";
import { dealState } from "@/lib/dealCheck";
import { AdminNav } from "../../AdminNav";
import { BlockForm } from "../BlockForm";

export const dynamic = "force-dynamic";

const when = (d: Date) => d.toLocaleString("en-NZ", { timeZone: "Pacific/Auckland", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

/**
 * Lê uma conversa. Só abre conversas que foram denunciadas, que têm alerta automático ou divergência no recibo
 * (o admin não navega por conversas normais: é o que a Privacy Policy promete).
 */
export default async function AdminSafetyConversation({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  if (!(await isAdmin())) redirect("/");
  const { id } = await params;
  const { error } = await searchParams;
  const conv = await db.conversation.findUnique({
    where: { id },
    include: {
      ad: { select: { id: true, title: true, priceCents: true } },
      buyer: { select: { id: true, name: true, email: true, createdAt: true, blockedAt: true, blockedReason: true, _count: { select: { chatReportsAgainst: true, safetyAlerts: true } } } },
      seller: { select: { id: true, name: true, email: true, createdAt: true, blockedAt: true, blockedReason: true, store: { select: { name: true, slug: true } }, _count: { select: { chatReportsAgainst: true, safetyAlerts: true } } } },
      messages: { orderBy: { createdAt: "asc" } },
      reports: { include: { reporter: { select: { name: true } } }, orderBy: { createdAt: "desc" } },
      deals: { select: { code: true, buyerConfirmedAt: true, sellerConfirmedAt: true, buyerAnswer: true, sellerAnswer: true, resolution: true } },
      _count: { select: { alerts: true } },
    },
  });
  if (!conv) notFound();
  // Conversa sem denúncia, alerta ou divergência de recibo: privada.
  const dealCase = conv.deals.some((d) => d.resolution || dealState(d) === "DISPUTED");
  if (conv.reports.length === 0 && conv._count.alerts === 0 && !dealCase) notFound();
  const openAlerts = await db.safetyAlert.count({ where: { conversationId: id, status: "OPEN" } });
  const openReports = conv.reports.filter((r) => r.status === "OPEN");
  const back = `/admin/safety/${id}`;

  const people = [
    { role: "Buyer", u: conv.buyer, label: conv.buyer.name },
    { role: "Seller", u: conv.seller, label: conv.seller.store?.name ?? conv.seller.name },
  ];

  return (
    <div className="adm">
      <AdminNav active="safety" />
      <p><Link href="/admin/safety">← Back to chat safety</Link></p>
      <div className="adm-head">
        <div>
          <h1>Conversation</h1>
          <p className="muted">
            About <Link href={`/listing/${conv.ad.id}`} target="_blank">{conv.ad.title}</Link> · {formatPrice(conv.ad.priceCents)} · started {when(conv.createdAt)}
            {conv.deals.length > 0 && <> · receipts: {conv.deals.map((d) => <Link key={d.code} href={`/receipt/${d.code}`} target="_blank">{d.code} </Link>)}</>}
          </p>
        </div>
      </div>
      {error === "reason" && <p className="error" role="alert">Write a reason before blocking someone.</p>}

      <div className="adm-panels sf-people">
        {people.map(({ role, u, label }) => (
          <section key={u.id} className="adm-panel">
            <span className="adm-label">{role}</span>
            <h3>{label} {u.blockedAt && <span className="sf-chip sf-chip-dark">Blocked</span>}</h3>
            <p className="muted">{u.email} · joined {u.createdAt.toLocaleDateString("en-NZ")}</p>
            <p className="muted">Reported {u._count.chatReportsAgainst}× · {u._count.safetyAlerts} scam alerts in all chats</p>
            {u.blockedAt ? (
              <>
                <p className="muted">Blocked {when(u.blockedAt)}: {u.blockedReason}</p>
                <form action={unblockUser.bind(null, u.id)}><input type="hidden" name="back" value={back} /><button className="btn-line">Unblock</button></form>
              </>
            ) : (
              <BlockForm userId={u.id} name={u.name} back={back} />
            )}
          </section>
        ))}
      </div>

      {conv.reports.length > 0 && (
        <section className="adm-section">
          <h2>Reports</h2>
          {conv.reports.map((r) => (
            <div key={r.id} className="adm-panel sf-item">
              <div className="row-between">
                <span><b>{chatReasonLabel(r.reason)}</b> · by {r.reporter.name} · {when(r.createdAt)}</span>
                {r.status === "OPEN" ? (
                  <form action={dismissReport.bind(null, r.id)}><input type="hidden" name="back" value={back} /><button className="btn-line sf-small">Nothing wrong</button></form>
                ) : (
                  <span className="sf-chip">{r.status === "ACTIONED" ? "Action taken" : "Closed"}{r.resolution ? `: ${r.resolution}` : ""}</span>
                )}
              </div>
              {r.details && <blockquote className="sf-quote">{r.details}</blockquote>}
            </div>
          ))}
        </section>
      )}

      <section className="adm-section">
        <h2>Messages ({conv.messages.length})</h2>
        <div className="sf-chat">
          {conv.messages.map((m) => {
            const isBuyer = m.senderId === conv.buyerId;
            return (
              <div key={m.id} id={`m-${m.id}`} className={`sf-bubble ${isBuyer ? "buyer" : "seller"}${m.flags.length ? " flagged" : ""}`}>
                <small className="sf-meta"><b>{isBuyer ? conv.buyer.name : conv.seller.name}</b> · {isBuyer ? "buyer" : "seller"} · {when(m.createdAt)}</small>
                <p>{m.body}</p>
                {m.flags.length > 0 && <div>{m.flags.map((f) => <span key={f} className={`sf-chip sf-${f}`}>{flagLabel(f)}</span>)}</div>}
              </div>
            );
          })}
          {conv.messages.length === 0 && <p className="muted">No messages.</p>}
        </div>
      </section>

      {(openReports.length > 0 || openAlerts > 0) && (
        <section className="adm-panel sf-close">
          <div className="row-between">
            <span>{openReports.length} open report{openReports.length === 1 ? "" : "s"} · {openAlerts} open alert{openAlerts === 1 ? "" : "s"} in this conversation</span>
            <form action={closeConversationCase.bind(null, id)}><input type="hidden" name="back" value="/admin/safety" /><button className="btn-accent">Everything is fine, close all</button></form>
          </div>
        </section>
      )}
    </div>
  );
}
