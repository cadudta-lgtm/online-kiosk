import { Fragment } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { confirmDeal } from "@/lib/actions";
import { submitReview } from "@/lib/reviewActions";
import { MAX_REVIEW_PHOTOS, REVIEW_TEXT_MAX, REVIEW_TITLE_MAX } from "@/lib/reviews";
import { PhotoUploader } from "@/components/PhotoUpload";
import "@/components/Reviews.css";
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

      {isParty && confirmed && (() => {
        const aboutSeller = me === deal.buyerId;
        const who = aboutSeller ? (deal.seller.store?.name ?? deal.seller.name.split(" ")[0]) : deal.buyer.name.split(" ")[0];
        if (myReview?.removedAt) {
          return (
            <div className="box">
              <strong>Your review was removed</strong>
              <p className="muted">It broke our <Link href="/guidelines">community guidelines</Link>{myReview.removedReason ? `: ${myReview.removedReason}` : "."} If you think this is a mistake, <Link href="/contact">contact us</Link>.</p>
            </div>
          );
        }
        return (
          <ActionForm action={submitReview} submit={myReview ? "Update review" : "Submit review"} pendingLabel="Saving…">
            <h2 style={{ margin: 0 }}>{myReview ? "Edit your review" : aboutSeller ? `How was your deal with ${who}?` : `Review ${who} as a buyer`}</h2>
            <input type="hidden" name="code" value={deal.code} />
            <strong>Overall rating</strong>
            <fieldset className="star-pick" aria-label="Overall rating">
              {[5, 4, 3, 2, 1].map((n) => (
                <Fragment key={n}>
                  <input type="radio" id={`star${n}`} name="rating" value={n} required defaultChecked={myReview?.rating === n} />
                  <label htmlFor={`star${n}`} title={`${n} ${n === 1 ? "star" : "stars"}`} aria-label={`${n} ${n === 1 ? "star" : "stars"}`}>★</label>
                </Fragment>
              ))}
            </fieldset>
            <label>
              Add a headline
              <input name="title" required minLength={3} maxLength={REVIEW_TITLE_MAX} defaultValue={myReview?.title ?? ""} placeholder="What's most important to know?" />
            </label>
            <label>
              Add a written review
              <textarea name="comment" rows={5} maxLength={REVIEW_TEXT_MAX} defaultValue={myReview?.comment ?? ""}
                placeholder={aboutSeller ? "Was the item as described? How was the communication, pick-up or delivery?" : "Was the buyer friendly, on time and clear?"} />
            </label>
            <PhotoUploader name="photos" kind="review" min={0} max={MAX_REVIEW_PHOTOS} initial={myReview?.photos ?? []}
              label={`Add photos (optional, up to ${MAX_REVIEW_PHOTOS})`} hint="Show the item you received or the work that was done. No faces or personal details, please." />
            <ul className="review-rules">
              <li>Describe your own experience with this deal, honestly.</li>
              <li>Don&apos;t accept money, discounts or gifts for a review, and don&apos;t ask for one: it&apos;s against our rules and the Fair Trading Act.</li>
              <li>No personal details, phone numbers or links. Your review shows your first name and last initial.</li>
            </ul>
            {myReview && <small className="muted">You posted this review on {myReview.createdAt.toLocaleDateString("en-NZ")}. You can update it at any time.</small>}
          </ActionForm>
        );
      })()}
    </div>
  );
}
