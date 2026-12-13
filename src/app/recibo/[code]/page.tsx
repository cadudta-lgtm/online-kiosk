import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { confirmDeal, submitReview } from "@/lib/actions";
import { dealStatus } from "@/lib/deals";
import { formatPrice } from "@/lib/format";
import { ActionForm } from "@/components/ActionForm";

export const dynamic = "force-dynamic";

// Página pública do recibo: qualquer pessoa com o código pode conferir se ele é verdadeiro.
// Detalhes pessoais (nomes completos) só aparecem para as duas partes.
export default async function ReceiptPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const deal = await db.deal.findUnique({
    where: { code: code.toUpperCase() },
    include: { ad: true, buyer: true, seller: { include: { store: true } }, reviews: true },
  });
  if (!deal) notFound();
  const me = await currentUserId();
  const isParty = me === deal.buyerId || me === deal.sellerId;
  const confirmed = dealStatus(deal) === "CONFIRMED";
  const myReview = deal.reviews.find((r) => r.authorId === me);
  const fmt = (d: Date | null) => (d ? `✓ Confirmado em ${d.toLocaleString("pt-BR")}` : "Aguardando confirmação");
  const iNeedToConfirm = (me === deal.buyerId && !deal.buyerConfirmedAt) || (me === deal.sellerId && !deal.sellerConfirmedAt);

  return (
    <div className="narrow">
      <div className="box receipt">
        <div className="row-between">
          <h1>Recibo de compra e venda</h1>
          <span className="code">{deal.code}</span>
        </div>
        <p className={confirmed ? "ok-text" : "muted"}>
          {confirmed ? "Recibo válido: negócio confirmado pelo comprador e pelo vendedor." : "Recibo válido, ainda aguardando confirmação das duas partes."}
        </p>
        <dl className="receipt-grid">
          <dt>Item</dt><dd><Link href={`/anuncio/${deal.adId}`}>{deal.ad.title}</Link></dd>
          <dt>Valor combinado</dt><dd>{formatPrice(deal.amountCents)}</dd>
          <dt>Vendedor</dt><dd>{deal.seller.store?.name ?? (isParty ? deal.seller.name : deal.seller.name.split(" ")[0])}</dd>
          <dt>Comprador</dt><dd>{isParty ? deal.buyer.name : `${deal.buyer.name.split(" ")[0]} (identidade protegida)`}</dd>
          <dt>Gerado em</dt><dd>{deal.createdAt.toLocaleString("pt-BR")}</dd>
          <dt>Prova</dt><dd>{deal.messageCount} mensagens no chat do Kiosk · impressão digital {deal.evidenceHash.slice(0, 16)}…</dd>
          <dt>Comprador</dt><dd>{fmt(deal.buyerConfirmedAt)}</dd>
          <dt>Vendedor</dt><dd>{fmt(deal.sellerConfirmedAt)}</dd>
        </dl>
        {iNeedToConfirm && (
          <form action={confirmDeal.bind(null, deal.code)}>
            <button className="btn-accent wide">{me === deal.buyerId ? "Confirmo que comprei" : "Confirmo que vendi / prestei o serviço"}</button>
          </form>
        )}
        <small className="muted">O Kiosk registra o acordo entre as partes, mas não processa pagamentos nem garante a entrega.</small>
      </div>

      {isParty && confirmed && (
        <ActionForm action={submitReview} submit={myReview ? "Atualizar avaliação" : "Enviar avaliação"}>
          <strong>Avalie {me === deal.buyerId ? "o vendedor" : "o comprador"}</strong>
          <input type="hidden" name="code" value={deal.code} />
          <fieldset className="inline-group">
            <legend>Nota</legend>
            {[5, 4, 3, 2, 1].map((n) => (
              <label key={n} className="inline"><input type="radio" name="rating" value={n} defaultChecked={(myReview?.rating ?? 5) === n} /> {"★".repeat(n)}</label>
            ))}
          </fieldset>
          <label>Comentário<textarea name="comment" rows={3} defaultValue={myReview?.comment ?? ""} /></label>
        </ActionForm>
      )}
    </div>
  );
}
