"use server";

import { scanMessage } from "./chatSafety";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "./db";
import { currentUserId } from "./auth";
import { formatPrice } from "./format";
import { HANDOVER, type Handover } from "./offers";
import type { FormState } from "./actions";

// Propostas dentro do chat: preço + combinado de entrega ficam registrados no site,
// e cada passo também vira uma mensagem na conversa (conta como evidência no recibo).

async function requireUser(next: string) {
  const id = await currentUserId();
  if (!id) redirect(`/login?next=${encodeURIComponent(next)}`);
  return id;
}

const offerSchema = z.object({
  conversationId: z.string().min(1),
  amount: z.string().transform((v) => v.replace(/[\s,$]/g, "")).pipe(z.string().regex(/^\d+(\.\d{1,2})?$/, "Enter the price you offer (e.g. 120 or 120.50).")),
  handover: z.enum(HANDOVER),
  place: z.string().trim().max(120).optional().transform((v) => v || null),
  when: z.string().trim().max(80).optional().transform((v) => v || null),
  note: z.string().trim().max(300).optional().transform((v) => v || null),
});

const HANDOVER_TEXT: Record<Handover, string> = {
  pickup: "pick-up from the seller",
  meetup: "meet in a public place",
  courier: "courier / tracked delivery",
};

function summary(o: { amountCents: number; handover: string; place: string | null; when: string | null }) {
  const parts = [formatPrice(o.amountCents), HANDOVER_TEXT[o.handover as Handover] ?? o.handover];
  if (o.place) parts.push(o.place);
  if (o.when) parts.push(o.when);
  return parts.join(" · ");
}

async function loadConv(conversationId: string, userId: string) {
  const conv = await db.conversation.findUnique({ where: { id: conversationId }, include: { ad: { select: { status: true } } } });
  if (!conv || (conv.buyerId !== userId && conv.sellerId !== userId)) return null;
  return conv;
}

export async function makeOffer(_: FormState, form: FormData): Promise<FormState> {
  const parsed = offerSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check the offer." };
  const { conversationId, amount, handover, place, when, note } = parsed.data;
  const userId = await requireUser(`/messages/${conversationId}`);
  const conv = await loadConv(conversationId, userId);
  if (!conv) return { error: "Conversation not found." };
  if (conv.ad.status === "SOLD") return { error: "This item is already marked as sold." };
  const amountCents = Math.round(Number(amount) * 100);
  if (amountCents <= 0) return { error: "Enter the price you offer." };

  // Uma proposta nova substitui a que estava em aberto (a minha é retirada; a da outra pessoa vira "contraproposta").
  const open = await db.offer.findMany({ where: { conversationId, status: "PENDING" } });
  const counter = open.some((o) => o.fromId !== userId);
  const isCounter = counter ? "Counter-offer" : "Offer";
  // Segurança do chat: não manda proposta para conta bloqueada; o texto livre (local e nota) passa pelo detector de golpe.
  const other = await db.user.findUnique({ where: { id: conv.buyerId === userId ? conv.sellerId : conv.buyerId }, select: { blockedAt: true } });
  if (other?.blockedAt) return { error: "This account has been suspended. Don't send money or personal details." };
  const flags = scanMessage(`${place ?? ""}\n${note ?? ""}`);
  const body = `💬 ${isCounter}: ${summary({ amountCents, handover, place, when })}${note ? `\nNote: ${note}` : ""}`;
  const results = await db.$transaction([
    ...open.map((o) => db.offer.update({ where: { id: o.id }, data: { status: o.fromId === userId ? "WITHDRAWN" : "DECLINED", respondedAt: new Date() } })),
    db.offer.create({ data: { conversationId, fromId: userId, amountCents, handover, place, when, note } }),
    db.message.create({ data: { conversationId, senderId: userId, body, flags } }),
    db.conversation.update({ where: { id: conversationId }, data: { updatedAt: new Date() } }),
  ]);
  if (flags.length) {
    const message = results[results.length - 2] as { id: string };
    await db.safetyAlert.create({ data: { messageId: message.id, conversationId, senderId: userId, flags } });
  }
  revalidatePath(`/messages/${conversationId}`);
  return { ok: counter ? "Counter-offer sent. It's saved in this chat." : "Offer sent. It's saved in this chat." };
}

export async function respondOffer(offerId: string, accept: boolean) {
  const offer = await db.offer.findUnique({ where: { id: offerId } });
  if (!offer) redirect("/messages");
  const userId = await requireUser(`/messages/${offer.conversationId}`);
  const conv = await loadConv(offer.conversationId, userId);
  // Só a outra pessoa responde, e só propostas em aberto.
  if (!conv || offer.fromId === userId || offer.status !== "PENDING") redirect(`/messages/${offer.conversationId}`);
  const body = accept
    ? `✅ Offer accepted: ${summary(offer)}. Next step: meet, check the item, then create the receipt here.`
    : `✖ Offer declined: ${formatPrice(offer.amountCents)}.`;
  await db.$transaction([
    db.offer.update({ where: { id: offerId }, data: { status: accept ? "ACCEPTED" : "DECLINED", respondedAt: new Date() } }),
    db.message.create({ data: { conversationId: offer.conversationId, senderId: userId, body } }),
    db.conversation.update({ where: { id: offer.conversationId }, data: { updatedAt: new Date() } }),
  ]);
  revalidatePath(`/messages/${offer.conversationId}`);
}

export async function withdrawOffer(offerId: string) {
  const offer = await db.offer.findUnique({ where: { id: offerId } });
  if (!offer) redirect("/messages");
  const userId = await requireUser(`/messages/${offer.conversationId}`);
  if (offer.fromId !== userId || offer.status !== "PENDING") redirect(`/messages/${offer.conversationId}`);
  await db.$transaction([
    db.offer.update({ where: { id: offerId }, data: { status: "WITHDRAWN", respondedAt: new Date() } }),
    db.message.create({ data: { conversationId: offer.conversationId, senderId: userId, body: `↩ Offer withdrawn: ${formatPrice(offer.amountCents)}.` } }),
  ]);
  revalidatePath(`/messages/${offer.conversationId}`);
}
