"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "./db";
import { currentUserId, isAdmin } from "./auth";
import { isOwnReviewPhoto } from "./storage";
import { MAX_REVIEW_PHOTOS, REPLY_MAX, REPORT_REASONS, REVIEW_TEXT_MAX, REVIEW_TITLE_MAX } from "./reviews";
import type { FormState } from "./actions";
import { canReview } from "./dealCheck";

const safeBack = (b: unknown) => (typeof b === "string" && b.startsWith("/") && !b.startsWith("//") ? b : "/");

async function requireUser(next: string) {
  const id = await currentUserId();
  if (!id) redirect(`/login?next=${encodeURIComponent(next)}`);
  return id;
}

/** Atualiza as páginas onde a avaliação aparece. */
async function refreshReviewPages(targetId: string, adId?: string) {
  const store = await db.store.findUnique({ where: { userId: targetId }, select: { slug: true } });
  if (store) revalidatePath(`/store/${store.slug}`);
  if (adId) revalidatePath(`/listing/${adId}`);
  revalidatePath(`/seller/${targetId}`);
}

// ---------- Escrever / editar ----------

export async function submitReview(_: FormState, form: FormData): Promise<FormState> {
  const code = String(form.get("code"));
  const userId = await requireUser(`/receipt/${code}`);
  const deal = await db.deal.findUnique({ where: { code } });
  if (!deal) return { error: "Receipt not found." };
  if (userId !== deal.buyerId && userId !== deal.sellerId) return { error: "You weren't part of this deal." };
  // Kiosk Assistant: os dois confirmaram, o admin confirmou, ou (só o comprador) o vendedor ficou 7 dias sem responder.
  const verifiedBy = canReview(deal, userId);
  if (!verifiedBy) return { error: "You can review once both sides have confirmed the deal." };

  const rating = Number(form.get("rating"));
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { error: "Choose 1 to 5 stars." };
  const title = String(form.get("title") ?? "").trim().replace(/\s+/g, " ");
  if (title.length < 3) return { error: "Add a short headline for your review." };
  if (title.length > REVIEW_TITLE_MAX) return { error: `Keep the headline under ${REVIEW_TITLE_MAX} characters.` };
  const comment = String(form.get("comment") ?? "").trim() || null;
  if (comment && comment.length > REVIEW_TEXT_MAX) return { error: `Keep your review under ${REVIEW_TEXT_MAX} characters.` };
  const photos = String(form.get("photos") ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
  if (photos.length > MAX_REVIEW_PHOTOS) return { error: `You can add up to ${MAX_REVIEW_PHOTOS} photos.` };
  if (photos.some((p) => !isOwnReviewPhoto(p, userId))) return { error: "One of the photos couldn't be used. Please upload it again." };

  const forSeller = userId === deal.buyerId;
  const targetId = forSeller ? deal.sellerId : deal.buyerId;
  const key = { dealId_authorId: { dealId: deal.id, authorId: userId } };
  const existing = await db.review.findUnique({ where: key, select: { id: true, removedAt: true } });
  if (existing?.removedAt) return { error: "This review was removed for breaking our community guidelines and can't be edited. Contact us if you think that's a mistake." };
  const data = { rating, title, comment, photos };
  if (existing) await db.review.update({ where: key, data: { ...data, editedAt: new Date() } });
  else await db.review.create({ data: { ...data, dealId: deal.id, adId: deal.adId, authorId: userId, targetId, forSeller, verifiedBy } });

  revalidatePath(`/receipt/${code}`);
  await refreshReviewPages(targetId, deal.adId);
  return { ok: existing ? "Your review was updated." : "Thanks for your review! It's now live." };
}

// ---------- "Helpful" ----------

export async function toggleHelpful(reviewId: string, back: string) {
  const to = safeBack(back);
  const userId = await requireUser(to);
  const review = await db.review.findUnique({ where: { id: reviewId }, select: { authorId: true, removedAt: true } });
  if (!review || review.removedAt || review.authorId === userId) return; // ninguém vota na própria avaliação
  const key = { reviewId_userId: { reviewId, userId } };
  const had = await db.reviewVote.findUnique({ where: key });
  if (had) await db.reviewVote.delete({ where: key });
  else await db.reviewVote.create({ data: { reviewId, userId } }).catch(() => null); // clique duplo
  const helpfulCount = await db.reviewVote.count({ where: { reviewId } });
  await db.review.update({ where: { id: reviewId }, data: { helpfulCount } });
  revalidatePath(to.split(/[?#]/)[0]);
}

// ---------- Resposta pública do vendedor ----------

export async function replyToReview(reviewId: string, _: FormState, form: FormData): Promise<FormState> {
  const userId = await requireUser("/");
  const review = await db.review.findUnique({ where: { id: reviewId }, select: { targetId: true, adId: true, removedAt: true } });
  if (!review || review.removedAt) return { error: "This review is no longer available." };
  if (review.targetId !== userId) return { error: "Only the seller who was reviewed can reply." };
  const reply = String(form.get("reply") ?? "").trim();
  if (reply.length > REPLY_MAX) return { error: `Keep your reply under ${REPLY_MAX} characters.` };
  await db.review.update({ where: { id: reviewId }, data: reply ? { sellerReply: reply, sellerReplyAt: new Date() } : { sellerReply: null, sellerReplyAt: null } });
  await refreshReviewPages(review.targetId, review.adId);
  return { ok: reply ? "Your reply is public." : "Your reply was removed." };
}

// ---------- Denúncia ----------

export async function reportReview(reviewId: string, _: FormState, form: FormData): Promise<FormState> {
  const userId = await requireUser("/");
  const review = await db.review.findUnique({ where: { id: reviewId }, select: { authorId: true, removedAt: true } });
  if (!review || review.removedAt) return { error: "This review is no longer available." };
  if (review.authorId === userId) return { error: "You can edit your own review from your receipt instead." };
  const reason = String(form.get("reason") ?? "");
  if (!REPORT_REASONS.some(([k]) => k === reason)) return { error: "Choose a reason." };
  const details = String(form.get("details") ?? "").trim().slice(0, 1000) || null;
  await db.reviewReport.upsert({
    where: { reviewId_reporterId: { reviewId, reporterId: userId } },
    update: { reason, details, status: "OPEN", resolvedAt: null },
    create: { reviewId, reporterId: userId, reason, details },
  });
  return { ok: "Thanks. Our team will check this review against the community guidelines. Honest negative reviews stay up." };
}

// ---------- Admin ----------

/** Mantém a avaliação no ar e fecha as denúncias abertas dela. */
export async function keepReview(reviewId: string) {
  if (!(await isAdmin())) redirect("/");
  await db.reviewReport.updateMany({ where: { reviewId, status: "OPEN" }, data: { status: "KEPT", resolvedAt: new Date() } });
  revalidatePath("/admin/reviews");
}

/** Remove a avaliação por quebrar as regras (motivo obrigatório; fica registrado). */
export async function removeReview(reviewId: string, form: FormData) {
  if (!(await isAdmin())) redirect("/");
  const reason = String(form.get("reason") ?? "").trim().slice(0, 300);
  if (!reason) redirect("/admin/reviews?error=reason");
  const review = await db.review.update({ where: { id: reviewId }, data: { removedAt: new Date(), removedReason: reason } });
  await db.reviewReport.updateMany({ where: { reviewId, status: "OPEN" }, data: { status: "REMOVED", resolvedAt: new Date() } });
  await refreshReviewPages(review.targetId, review.adId);
  revalidatePath("/admin/reviews");
}

/** Desfaz uma remoção feita por engano. */
export async function restoreReview(reviewId: string) {
  if (!(await isAdmin())) redirect("/");
  const review = await db.review.update({ where: { id: reviewId }, data: { removedAt: null, removedReason: null } });
  await refreshReviewPages(review.targetId, review.adId);
  revalidatePath("/admin/reviews");
}
