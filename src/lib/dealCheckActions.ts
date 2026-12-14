"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "./db";
import { currentUserId, isAdmin } from "./auth";
import { evidenceHash, newDealCode } from "./deals";
import { ANSWERS, type Answer, dealState, isFinal } from "./dealCheck";
import { scanMessage } from "./chatSafety";
import { formatPrice } from "./format";
import { getI18n } from "./i18n/server";
import type { FormState } from "./actions";

// Kiosk Assistant: cada lado responde em separado se a negociação aconteceu.
// A resposta vira uma mensagem no chat (o outro lado vê na hora e fica como evidência no recibo).

const ANSWER_TEXT: Record<Answer, string> = {
  YES: "Yes, the deal happened",
  NO: "No, the deal didn't happen",
  NOT_YET: "Not yet",
};

/** "2026-12-14" → data ao meio-dia de NZ (evita mudar de dia por causa do fuso). */
function parseDay(v: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
  const d = new Date(`${v}T12:00:00+13:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

export async function answerDealCheck(_: FormState, form: FormData): Promise<FormState> {
  const { t } = await getI18n();
  const conversationId = String(form.get("conversationId") ?? "");
  const me = await currentUserId();
  if (!me) redirect(`/login?next=/messages/${conversationId}`);

  const conv = await db.conversation.findUnique({
    where: { id: conversationId },
    include: {
      messages: { orderBy: { createdAt: "asc" } },
      offers: { where: { status: "ACCEPTED" }, orderBy: { respondedAt: "desc" }, take: 1 },
      deals: { orderBy: { createdAt: "desc" } },
      buyer: { select: { name: true, blockedAt: true } },
      seller: { select: { name: true, blockedAt: true } },
    },
  });
  if (!conv || (conv.buyerId !== me && conv.sellerId !== me)) return { error: t("dc.err.notFound") };
  const isBuyer = conv.buyerId === me;

  const answer = String(form.get("answer") ?? "") as Answer;
  if (!(ANSWERS as readonly string[]).includes(answer)) return { error: t("dc.err.pick") };

  const note = String(form.get("note") ?? "").trim().replace(/\s+/g, " ").slice(0, 300) || null;
  if (note && scanMessage(note).length) return { error: t("dc.err.note") };

  let amountCents: number | null = null;
  let dealDate: Date | null = null;
  if (answer === "YES") {
    const raw = String(form.get("amount") ?? "").replace(/[\s,$]/g, "");
    amountCents = Math.round(Number(raw) * 100);
    if (!/^\d+(\.\d{1,2})?$/.test(raw) || amountCents <= 0) return { error: t("dc.err.amount") };
    dealDate = parseDay(String(form.get("date") ?? ""));
    if (!dealDate) return { error: t("dc.err.date") };
    if (dealDate.getTime() > Date.now() + 864e5 || dealDate < new Date(conv.createdAt.getTime() - 864e5)) return { error: t("dc.err.dateRange") };
  }

  // Qual recibo: o pedido (code) ou o que ainda está em aberto nesta conversa.
  const code = String(form.get("code") ?? "").toUpperCase();
  let deal = code ? conv.deals.find((d) => d.code === code) : conv.deals.find((d) => !isFinal(dealState(d)));
  if (code && !deal) return { error: t("dc.err.notFound") };
  if (deal && isFinal(dealState(deal))) return { error: t("dc.err.closed") };

  const accepted = conv.offers[0];
  if (!deal) {
    if (answer === "YES") {
      // Evidência mínima: as duas partes precisam ter conversado pela plataforma.
      const fromBuyer = conv.messages.filter((m) => m.senderId === conv.buyerId).length;
      const fromSeller = conv.messages.filter((m) => m.senderId === conv.sellerId).length;
      if (fromBuyer < 1 || fromSeller < 1 || conv.messages.length < 3) return { error: t("dc.err.chatFirst") };
    } else if (!accepted) {
      return { error: t("dc.err.nothing") };
    }
  }

  const now = new Date();
  const side = isBuyer
    ? { buyerAnswer: answer, buyerAnsweredAt: now, buyerAmountCents: amountCents, buyerDealDate: dealDate, buyerNote: note }
    : { sellerAnswer: answer, sellerAnsweredAt: now, sellerAmountCents: amountCents, sellerDealDate: dealDate, sellerNote: note };
  const confirmKey = isBuyer ? "buyerConfirmedAt" : "sellerConfirmedAt";
  const prevConfirmed = deal ? deal[confirmKey] : null;
  const confirm = { [confirmKey]: answer === "YES" ? (prevConfirmed ?? now) : null };

  // A resposta vira mensagem no chat: o outro lado vê na hora (antifraude) e ela entra na prova do recibo.
  const who = isBuyer ? "buyer" : "seller";
  const extra = answer === "YES" ? ` (${formatPrice(amountCents!)}, ${dealDate!.toLocaleDateString("en-NZ", { timeZone: "Pacific/Auckland", day: "numeric", month: "short" })})` : "";
  const body = `🤖 Kiosk Assistant: the ${who} answered "${ANSWER_TEXT[answer]}"${extra}.${note ? `\nNote: ${note}` : ""}`;
  const msg = await db.message.create({ data: { conversationId, senderId: me, body } });
  const evidence = [...conv.messages, msg];
  const proof = { messageCount: evidence.length, evidenceHash: evidenceHash(evidence) };

  if (deal) {
    deal = await db.deal.update({ where: { id: deal.id }, data: { ...side, ...confirm, ...proof } });
  } else {
    deal = await db.deal.create({
      data: {
        code: newDealCode(),
        conversationId,
        adId: conv.adId,
        buyerId: conv.buyerId,
        sellerId: conv.sellerId,
        // Recibo pré-preenchido pela proposta aceita (anúncio, contas, preço, entrega, data).
        amountCents: accepted?.amountCents ?? amountCents!,
        offerId: accepted?.id ?? null,
        handover: accepted?.handover ?? null,
        place: accepted?.place ?? null,
        agreedWhen: accepted?.when ?? null,
        ...side,
        ...confirm,
        ...proof,
      },
    });
  }

  // Os dois disseram Sim com o mesmo valor: esse vira o valor do recibo.
  const state = dealState(deal);
  if (state === "CONFIRMED" && deal.buyerAmountCents && deal.buyerAmountCents === deal.sellerAmountCents && deal.amountCents !== deal.buyerAmountCents) {
    await db.deal.update({ where: { id: deal.id }, data: { amountCents: deal.buyerAmountCents } });
  }
  await db.conversation.update({ where: { id: conversationId }, data: { updatedAt: now } });

  revalidatePath(`/messages/${conversationId}`);
  revalidatePath(`/receipt/${deal.code}`);
  revalidatePath("/buying");
  revalidatePath("/dashboard");
  if (state === "DISPUTED") revalidatePath("/admin/safety");

  const ok =
    state === "CONFIRMED" ? t("dc.ok.confirmed")
    : state === "DISPUTED" ? t("dc.ok.disputed")
    : state === "VOID" ? t("dc.ok.void")
    : t("dc.ok.saved");
  return { ok };
}

// ---------- Admin: decide uma divergência ----------

export async function resolveDealCheck(dealId: string, form: FormData) {
  if (!(await isAdmin())) redirect("/");
  const decision = String(form.get("decision") ?? "");
  const note = String(form.get("note") ?? "").trim().slice(0, 500);
  if (!["HAPPENED", "DID_NOT_HAPPEN"].includes(decision) || !note) redirect("/admin/safety?error=dealnote#sf-deals");
  const deal = await db.deal.update({ where: { id: dealId }, data: { resolution: decision, resolutionNote: note, resolvedAt: new Date() } });
  if (decision === "DID_NOT_HAPPEN") {
    // Recibo anulado: avaliações feitas a partir dele saem do ar (e da nota).
    await db.review.updateMany({ where: { dealId, removedAt: null }, data: { removedAt: new Date(), removedReason: "The Kiosk team found this deal didn't happen." } });
  }
  revalidatePath("/admin/safety");
  revalidatePath(`/receipt/${deal.code}`);
  revalidatePath(`/messages/${deal.conversationId}`);
}

/** Reabre um caso já decidido (engano do admin). */
export async function reopenDealCheck(dealId: string) {
  if (!(await isAdmin())) redirect("/");
  const deal = await db.deal.update({ where: { id: dealId }, data: { resolution: null, resolutionNote: null, resolvedAt: null } });
  revalidatePath("/admin/safety");
  revalidatePath(`/receipt/${deal.code}`);
}
