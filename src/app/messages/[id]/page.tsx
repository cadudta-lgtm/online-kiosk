import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { createDeal } from "@/lib/actions";
import { dealStatus } from "@/lib/deals";
import { formatPrice } from "@/lib/format";
import { ChatBox } from "@/components/ChatBox";
import { ActionForm } from "@/components/ActionForm";

export const dynamic = "force-dynamic";

export default async function ConversationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await currentUserId();
  if (!me) redirect(`/login?next=/messages/${id}`);
  const conv = await db.conversation.findUnique({
    where: { id },
    include: {
      ad: true, buyer: true, seller: { include: { store: true } },
      messages: { orderBy: { createdAt: "asc" }, take: 200 },
      deals: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!conv || (conv.buyerId !== me && conv.sellerId !== me)) notFound();
  await db.message.updateMany({ where: { conversationId: conv.id, senderId: { not: me }, readAt: null }, data: { readAt: new Date() } });
  const other = conv.buyerId === me ? (conv.seller.store?.name ?? conv.seller.name) : conv.buyer.name;
  const openDeal = conv.deals.find((d) => dealStatus(d) === "PENDING");

  return (
    <div className="narrow">
      <div className="box">
        <strong>{other}</strong>
        <p className="muted">About: <Link href={`/listing/${conv.adId}`}>{conv.ad.title}</Link> · {formatPrice(conv.ad.priceCents)}</p>
      </div>
      {conv.deals.map((d) => (
        <Link key={d.id} href={`/receipt/${d.code}`} className="box deal-line">
          Receipt <strong>{d.code}</strong> · {formatPrice(d.amountCents)} · {dealStatus(d) === "CONFIRMED" ? "✓ confirmed by both" : "awaiting confirmation"}
        </Link>
      ))}
      <ChatBox
        conversationId={conv.id}
        me={me}
        initial={conv.messages.map((m) => ({ id: m.id, senderId: m.senderId, body: m.body, createdAt: m.createdAt.toISOString() }))}
      />
      {!openDeal && (
        <details className="box">
          <summary><strong>Closed the deal? Create a sale receipt</strong></summary>
          <p className="muted">The receipt uses this conversation as evidence and gets an anti-fraud code. Once the buyer and seller both confirm, the deal counts towards reviews and rankings.</p>
          <ActionForm action={createDeal} submit="Create receipt" className="form" pendingLabel="Creating…">
            <input type="hidden" name="conversationId" value={conv.id} />
            <label>Agreed amount (NZ$)<input name="amount" required inputMode="decimal" defaultValue={(conv.ad.priceCents / 100).toFixed(2)} /></label>
          </ActionForm>
        </details>
      )}
    </div>
  );
}
