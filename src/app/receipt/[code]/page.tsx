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
  const fmt = (d: Date | null) => (d ? `✓ Confirmed on ${d.toLocaleString("en-NZ", { timeZone: "Pacific/Auckland" })}` : "Awaiting confirmation");
  const iNeedToConfirm = (me === deal.buyerId && !deal.buyerConfirmedAt) || (me === deal.sellerId && !deal.sellerConfirmedAt);

  return (
    <div className="narrow">
      <div className="box receipt">
        {confirmed && (
          <span className="stamp" aria-hidden="true">
            <span className="stamp-k">K</span>
            <span>Confirmed</span>
            <small>by buyer &amp; seller</small>
          </span>
        )}
        <div className="row-between">
          <h1>Sale receipt</h1>
          <span className="code">{deal.code}</span>
        </div>
        <p className={confirmed ? "ok-text" : "muted"}>
          {confirmed ? "Valid receipt: deal confirmed by both buyer and seller." : "Valid receipt, still awaiting confirmation from both sides."}
        </p>
        <dl className="receipt-grid">
          <dt>Item</dt><dd><Link href={`/listing/${deal.adId}`}>{deal.ad.title}</Link></dd>
          <dt>Agreed amount</dt><dd>{formatPrice(deal.amountCents)}</dd>
          <dt>Seller</dt><dd>{deal.seller.store?.name ?? (isParty ? deal.seller.name : deal.seller.name.split(" ")[0])}</dd>
          <dt>Buyer</dt><dd>{isParty ? deal.buyer.name : `${deal.buyer.name.split(" ")[0]} (identity protected)`}</dd>
          <dt>Created</dt><dd>{deal.createdAt.toLocaleString("en-NZ", { timeZone: "Pacific/Auckland" })}</dd>
          <dt>Evidence</dt><dd>{deal.messageCount} messages in Kiosk chat · fingerprint {deal.evidenceHash.slice(0, 16)}…</dd>
          <dt>Buyer confirmation</dt><dd>{fmt(deal.buyerConfirmedAt)}</dd>
          <dt>Seller confirmation</dt><dd>{fmt(deal.sellerConfirmedAt)}</dd>
        </dl>
        {iNeedToConfirm && (
          <form action={confirmDeal.bind(null, deal.code)}>
            <button className="btn-accent wide">{me === deal.buyerId ? "I confirm I bought this" : "I confirm I sold this / provided the service"}</button>
          </form>
        )}
        <small className="muted">Kiosk records the agreement between the parties but does not process payments or guarantee delivery.</small>
      </div>

      {isParty && confirmed && (
        <ActionForm action={submitReview} submit={myReview ? "Update review" : "Submit review"}>
          <strong>Review the {me === deal.buyerId ? "seller" : "buyer"}</strong>
          <input type="hidden" name="code" value={deal.code} />
          <fieldset className="inline-group">
            <legend>Rating</legend>
            {[5, 4, 3, 2, 1].map((n) => (
              <label key={n} className="inline"><input type="radio" name="rating" value={n} defaultChecked={(myReview?.rating ?? 5) === n} /> {"★".repeat(n)}</label>
            ))}
          </fieldset>
          <label>Comment<textarea name="comment" rows={3} defaultValue={myReview?.comment ?? ""} /></label>
        </ActionForm>
      )}
    </div>
  );
}
