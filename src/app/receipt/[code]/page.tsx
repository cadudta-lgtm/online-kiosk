import { Fragment } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { submitReview } from "@/lib/reviewActions";
import { MAX_REVIEW_PHOTOS, REVIEW_TEXT_MAX, REVIEW_TITLE_MAX } from "@/lib/reviews";
import { PhotoUploader } from "@/components/PhotoUpload";
import "@/components/Reviews.css";
import { answers, canReview, dealState } from "@/lib/dealCheck";
import { DealCheckPanel } from "@/components/DealCheckPanel";
import { getI18n } from "@/lib/i18n/server";
import { formatPrice } from "@/lib/format";
import { ActionForm } from "@/components/ActionForm";

export const dynamic = "force-dynamic";

// Página pública do recibo: qualquer pessoa com o código pode conferir se ele é verdadeiro.
// Detalhes pessoais (nomes completos) só aparecem para as duas partes.
export default async function ReceiptPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const deal = await db.deal.findUnique({
    where: { code: code.toUpperCase() },
    include: {
      ad: true, buyer: true, seller: { include: { store: true } }, reviews: true,
      conversation: { include: { offers: { where: { status: "ACCEPTED" }, orderBy: { respondedAt: "desc" }, take: 1 } } },
    },
  });
  if (!deal) notFound();
  const me = await currentUserId();
  const isParty = me === deal.buyerId || me === deal.sellerId;
  const { t } = await getI18n();
  const state = dealState(deal);
  const confirmed = state === "CONFIRMED" || state === "ADMIN_CONFIRMED";
  const reviewAs = canReview(deal, me); // BOTH | BUYER_CHAT | ADMIN | null
  const myReview = deal.reviews.find((r) => r.authorId === me);
  const ans = answers(deal);
  // Cada resposta aparece no recibo (ninguém confirma escondido do outro).
  const fmt = (a: string | null, at: Date | null) => {
    const label = a ? t(`dc.ans.${a as "YES" | "NO" | "NOT_YET"}`) : t("dc.ans.NONE");
    return at && a ? `${a === "YES" ? "✓ " : ""}${label} · ${at.toLocaleString("en-NZ", { timeZone: "Pacific/Auckland" })}` : label;
  };
  const statusText: Record<typeof state, string> = {
    CONFIRMED: "Valid receipt: deal confirmed by both buyer and seller.",
    ADMIN_CONFIRMED: "Valid receipt: the Kiosk team checked this deal and confirmed it happened.",
    BUYER_VERIFIED: "Valid receipt, confirmed by the buyer and backed by the Kiosk chat and accepted offer. The seller didn't answer within 7 days. It doesn't count towards the seller's rankings.",
    DISPUTED: "Under review: the buyer and seller gave different answers. The Kiosk team will decide.",
    VOID: "This deal didn't happen. The receipt is void.",
    PENDING: "Valid receipt, still awaiting confirmation from both sides.",
  };

  return (
    <div className="narrow">
      <div className="box receipt">
        {confirmed && (
          <span className="stamp" aria-hidden="true">
            <span className="stamp-k">K</span>
            <span>Confirmed</span>
            <small>{state === "CONFIRMED" ? <>by buyer &amp; seller</> : <>by the Kiosk team</>}</small>
          </span>
        )}
        <div className="row-between">
          <h1>Sale receipt</h1>
          <span className="code">{deal.code}</span>
        </div>
        <p className={confirmed ? "ok-text" : state === "DISPUTED" || state === "VOID" ? "error" : "muted"}>{statusText[state]}</p>
        <dl className="receipt-grid">
          <dt>Item</dt><dd><Link href={`/listing/${deal.adId}`}>{deal.ad.title}</Link></dd>
          <dt>Agreed amount</dt><dd>{formatPrice(deal.amountCents)}
            {isParty && deal.buyerAmountCents && deal.sellerAmountCents && deal.buyerAmountCents !== deal.sellerAmountCents
              ? <small className="muted"> (buyer says {formatPrice(deal.buyerAmountCents)}, seller says {formatPrice(deal.sellerAmountCents)})</small> : null}</dd>
          {deal.handover && <><dt>Handover</dt><dd>{t(`offer.h.${deal.handover as "meetup" | "pickup" | "courier"}`)}{isParty && deal.place ? ` · ${deal.place}` : ""}</dd></>}
          <dt>Seller</dt><dd>{deal.seller.store?.name ?? (isParty ? deal.seller.name : deal.seller.name.split(" ")[0])}</dd>
          <dt>Buyer</dt><dd>{isParty ? deal.buyer.name : `${deal.buyer.name.split(" ")[0]} (identity protected)`}</dd>
          <dt>Created</dt><dd>{deal.createdAt.toLocaleString("en-NZ", { timeZone: "Pacific/Auckland" })}</dd>
          <dt>Evidence</dt><dd>{deal.messageCount} messages in Kiosk chat · fingerprint {deal.evidenceHash.slice(0, 16)}…</dd>
          <dt>Buyer&apos;s answer</dt><dd>{fmt(ans.buyer, deal.buyerAnsweredAt ?? deal.buyerConfirmedAt)}</dd>
          <dt>Seller&apos;s answer</dt><dd>{fmt(ans.seller, deal.sellerAnsweredAt ?? deal.sellerConfirmedAt)}</dd>
          {deal.resolution && <><dt>Kiosk team</dt><dd>{deal.resolution === "HAPPENED" ? "Confirmed the deal happened" : "Found the deal didn't happen"}{deal.resolvedAt ? ` · ${deal.resolvedAt.toLocaleDateString("en-NZ")}` : ""}</dd></>}
        </dl>
        <small className="muted">Kiosk records the agreement between the parties but does not process payments or guarantee delivery.</small>
      </div>

      {isParty && me && (
        <DealCheckPanel
          me={me}
          compact
          conv={{ id: deal.conversationId, buyerId: deal.buyerId, sellerId: deal.sellerId, buyerName: deal.buyer.name, sellerName: deal.seller.store?.name ?? deal.seller.name, adTitle: deal.ad.title, adPriceCents: deal.ad.priceCents }}
          deal={deal}
          accepted={deal.conversation.offers[0] ?? null}
        />
      )}

      {isParty && (reviewAs || myReview?.removedAt) && (() => {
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
            {reviewAs === "BUYER_CHAT" && <small className="muted">The seller didn&apos;t confirm this deal, so your review shows a &quot;Buyer-confirmed deal&quot; badge. It counts in the seller&apos;s rating but not in Kiosk rankings.</small>}
            {myReview && <small className="muted">You posted this review on {myReview.createdAt.toLocaleDateString("en-NZ")}. You can update it at any time.</small>}
          </ActionForm>
        );
      })()}
    </div>
  );
}
