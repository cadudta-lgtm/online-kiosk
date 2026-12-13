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
  if (!me) redirect(`/entrar?next=/mensagens/${id}`);
  const conv = await db.conversation.findUnique({
    where: { id },
    include: {
      ad: true, buyer: true, seller: { include: { store: true } },
      messages: { orderBy: { createdAt: "asc" }, take: 200 },
      deals: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!conv || (conv.buyerId !== me && conv.sellerId !== me)) notFound();
  const other = conv.buyerId === me ? (conv.seller.store?.name ?? conv.seller.name) : conv.buyer.name;
  const openDeal = conv.deals.find((d) => dealStatus(d) === "PENDING");

  return (
    <div className="narrow">
      <div className="box">
        <strong>{other}</strong>
        <p className="muted">Sobre: <Link href={`/anuncio/${conv.adId}`}>{conv.ad.title}</Link> · {formatPrice(conv.ad.priceCents)}</p>
      </div>
      {conv.deals.map((d) => (
        <Link key={d.id} href={`/recibo/${d.code}`} className="box deal-line">
          Recibo <strong>{d.code}</strong> · {formatPrice(d.amountCents)} · {dealStatus(d) === "CONFIRMED" ? "✓ confirmado pelos dois" : "aguardando confirmação"}
        </Link>
      ))}
      <ChatBox
        conversationId={conv.id}
        me={me}
        initial={conv.messages.map((m) => ({ id: m.id, senderId: m.senderId, body: m.body, createdAt: m.createdAt.toISOString() }))}
      />
      {!openDeal && (
        <details className="box">
          <summary><strong>Fecharam negócio? Gerar recibo de compra e venda</strong></summary>
          <p className="muted">O recibo usa o histórico desta conversa como prova e recebe um código antifraude. Comprador e vendedor confirmam, e o negócio passa a contar nas avaliações e no ranking.</p>
          <ActionForm action={createDeal} submit="Gerar recibo" className="form" pendingLabel="Gerando…">
            <input type="hidden" name="conversationId" value={conv.id} />
            <label>Valor combinado (R$)<input name="amount" required inputMode="decimal" defaultValue={(conv.ad.priceCents / 100).toFixed(2).replace(".", ",")} /></label>
          </ActionForm>
        </details>
      )}
    </div>
  );
}
