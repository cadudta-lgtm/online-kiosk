import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { dealStatus } from "@/lib/deals";
import { formatPrice } from "@/lib/format";
import { ChatBox } from "@/components/ChatBox";
import { ActionForm } from "@/components/ActionForm";
import { getI18n } from "@/lib/i18n/server";
import { reportConversation } from "@/lib/safetyActions";
import { CHAT_REPORT_REASONS } from "@/lib/chatSafety";
import { DealSafety } from "@/components/DealSafety";
import { OfferPanel } from "@/components/OfferPanel";
import { DealCheckPanel } from "@/components/DealCheckPanel";
import { isFinal } from "@/lib/dealCheck";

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
  // Kiosk Assistant: o recibo em aberto; senão a proposta aceita que ainda não tem recibo; senão o último recibo.
  const accepted = conv.offers.find((o) => o.status === "ACCEPTED") ?? null;
  const openDeal = conv.deals.find((d) => !isFinal(dealStatus(d)));
  const newOffer = accepted && !conv.deals.some((d) => d.offerId === accepted.id || d.createdAt > (accepted.respondedAt ?? accepted.createdAt));
  const checkDeal = openDeal ?? (newOffer ? null : conv.deals[0] ?? null);

  return (
    <div className="narrow">
      <div className="box">
        <strong>{other}</strong>
        <p className="muted">{t("msg.about")} <Link href={`/listing/${conv.adId}`}>{conv.ad.title}</Link> · {formatPrice(conv.ad.priceCents)}</p>
      </div>
      {conv.deals.map((d) => (
        <Link key={d.id} href={`/receipt/${d.code}`} className="box deal-line">
          {t("msg.receipt")} <strong>{d.code}</strong> · {formatPrice(d.amountCents)} · {t(`dc.badge.${dealStatus(d)}`)}
        </Link>
      ))}
      {otherUser.blockedAt && <p className="box chat-blocked" role="alert">{t("chat.blockedOther")}</p>}
      <DealSafety open={conv.messages.length < 4} />
      <OfferPanel conversationId={conv.id} me={me} isBuyer={conv.buyerId === me} offers={conv.offers}
        listPriceCents={conv.ad.priceCents} sold={conv.ad.status === "SOLD"} />
      <DealCheckPanel
        me={me}
        conv={{ id: conv.id, buyerId: conv.buyerId, sellerId: conv.sellerId, buyerName: conv.buyer.name, sellerName: conv.seller.store?.name ?? conv.seller.name, adTitle: conv.ad.title, adPriceCents: conv.ad.priceCents }}
        deal={checkDeal}
        accepted={checkDeal ? null : accepted}
      />
      <ChatBox
        conversationId={conv.id}
        me={me}
        disabled={!!otherUser.blockedAt}
        initial={conv.messages.map((m) => ({ id: m.id, senderId: m.senderId, body: m.body, createdAt: m.createdAt.toISOString(), flags: m.flags }))}
      />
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
