import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { createDeal } from "@/lib/actions";
import { dealStatus } from "@/lib/deals";
import { formatPrice } from "@/lib/format";
import { ChatBox } from "@/components/ChatBox";
import { ActionForm } from "@/components/ActionForm";
import { getI18n } from "@/lib/i18n/server";
import { reportConversation } from "@/lib/safetyActions";
import { CHAT_REPORT_REASONS } from "@/lib/chatSafety";
import { DealSafety } from "@/components/DealSafety";
import { OfferPanel } from "@/components/OfferPanel";

export const dynamic = "force-dynamic";

export default async function ConversationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await currentUserId();
  if (!me) redirect(`/login?next=/messages/${id}`);
  const { t } = await getI18n();
  const conv = await db.conversation.findUnique({
    where: { id },
    include: {
      ad: true, buyer: true, seller: { include: { store: true } },
      messages: { orderBy: { createdAt: "asc" }, take: 200 },
      deals: { orderBy: { createdAt: "desc" } },
      offers: { orderBy: { createdAt: "desc" }, take: 20 },
    },
  });
  if (!conv || (conv.buyerId !== me && conv.sellerId !== me)) notFound();
  await db.message.updateMany({ where: { conversationId: conv.id, senderId: { not: me }, readAt: null }, data: { readAt: new Date() } });
  const otherUser = conv.buyerId === me ? conv.seller : conv.buyer;
  const other = conv.buyerId === me ? (conv.seller.store?.name ?? conv.seller.name) : conv.buyer.name;
  const openDeal = conv.deals.find((d) => dealStatus(d) === "PENDING");
  const accepted = conv.offers.find((o) => o.status === "ACCEPTED");

  return (
    <div className="narrow">
      <div className="box">
        <strong>{other}</strong>
        <p className="muted">{t("msg.about")} <Link href={`/listing/${conv.adId}`}>{conv.ad.title}</Link> · {formatPrice(conv.ad.priceCents)}</p>
      </div>
      {conv.deals.map((d) => (
        <Link key={d.id} href={`/receipt/${d.code}`} className="box deal-line">
          {t("msg.receipt")} <strong>{d.code}</strong> · {formatPrice(d.amountCents)} · {dealStatus(d) === "CONFIRMED" ? t("msg.confirmedBoth") : t("msg.awaiting")}
        </Link>
      ))}
      {otherUser.blockedAt && <p className="box chat-blocked" role="alert">{t("chat.blockedOther")}</p>}
      <DealSafety open={conv.messages.length < 4} />
      <OfferPanel conversationId={conv.id} me={me} isBuyer={conv.buyerId === me} offers={conv.offers}
        listPriceCents={conv.ad.priceCents} sold={conv.ad.status === "SOLD"} />
      <ChatBox
        conversationId={conv.id}
        me={me}
        disabled={!!otherUser.blockedAt}
        initial={conv.messages.map((m) => ({ id: m.id, senderId: m.senderId, body: m.body, createdAt: m.createdAt.toISOString(), flags: m.flags }))}
      />
      {!openDeal && (
        <details className="box">
          <summary><strong>{t("msg.closedDeal")}</strong></summary>
          <p className="muted">{t("msg.receiptInfo")}</p>
          <ActionForm action={createDeal} submit={t("msg.createReceipt")} className="form" pendingLabel={t("msg.creating")}>
            <input type="hidden" name="conversationId" value={conv.id} />
            <label>{t("msg.amount")}<input name="amount" required inputMode="decimal" defaultValue={((accepted?.amountCents ?? conv.ad.priceCents) / 100).toFixed(2)} /></label>
          </ActionForm>
        </details>
      )}
      <details className="box chat-report">
        <summary><strong>{t("chat.report.title")}</strong></summary>
        <p className="muted">{t("chat.report.info")}</p>
        <ActionForm action={reportConversation} submit={t("chat.report.send")} className="form" pendingLabel={t("form.wait")}>
          <input type="hidden" name="conversationId" value={conv.id} />
          <fieldset className="chat-report-reasons">
            <legend>{t("chat.report.reason")}</legend>
            {CHAT_REPORT_REASONS.map((r) => (
              <label key={r}><input type="radio" name="reason" value={r} required /> {t(`chat.report.reason.${r}`)}</label>
            ))}
          </fieldset>
          <label>{t("chat.report.details")}<textarea name="details" rows={3} maxLength={1000} /></label>
        </ActionForm>
      </details>
    </div>
  );
}
