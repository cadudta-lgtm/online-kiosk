"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "./db";
import { currentUserId, isAdmin } from "./auth";
import { CHAT_REPORT_REASONS } from "./chatSafety";
import { getI18n } from "./i18n/server";
import type { FormState } from "./actions";

// ---------- Quem usa o chat ----------

/** Denunciar a conversa (só quem participa dela). */
export async function reportConversation(_: FormState, form: FormData): Promise<FormState> {
  const { t } = await getI18n();
  const conversationId = String(form.get("conversationId") ?? "");
  const me = await currentUserId();
  if (!me) redirect(`/login?next=/messages/${conversationId}`);
  const conv = await db.conversation.findUnique({ where: { id: conversationId }, select: { buyerId: true, sellerId: true } });
  if (!conv || (conv.buyerId !== me && conv.sellerId !== me)) return { error: t("chat.report.error") };
  const reason = String(form.get("reason") ?? "");
  if (!(CHAT_REPORT_REASONS as readonly string[]).includes(reason)) return { error: t("chat.report.pickReason") };
  const details = String(form.get("details") ?? "").trim().slice(0, 1000) || null;
  const open = await db.chatReport.findFirst({ where: { conversationId, reporterId: me, status: "OPEN" }, select: { id: true } });
  if (open) return { ok: t("chat.report.already") };
  await db.chatReport.create({
    data: { conversationId, reporterId: me, reportedId: conv.buyerId === me ? conv.sellerId : conv.buyerId, reason, details },
  });
  revalidatePath("/admin/safety");
  return { ok: t("chat.report.sent") };
}

// ---------- Admin ----------

async function requireAdmin() {
  if (!(await isAdmin())) redirect("/");
}

const back = (f: FormData) => {
  const b = String(f.get("back") ?? "");
  return b.startsWith("/admin/safety") ? b : "/admin/safety";
};

/** Denúncia ou alerta verificado e sem problema. */
export async function dismissReport(id: string, form: FormData) {
  await requireAdmin();
  await db.chatReport.update({ where: { id }, data: { status: "DISMISSED", resolvedAt: new Date(), resolution: String(form.get("note") ?? "").trim().slice(0, 300) || null } });
  redirect(back(form));
}

export async function dismissAlert(id: string, form: FormData) {
  await requireAdmin();
  await db.safetyAlert.update({ where: { id }, data: { status: "DISMISSED", resolvedAt: new Date() } });
  redirect(back(form));
}

/** Fecha de uma vez tudo o que está aberto numa conversa (depois de ler). */
export async function closeConversationCase(conversationId: string, form: FormData) {
  await requireAdmin();
  const now = new Date();
  await db.$transaction([
    db.chatReport.updateMany({ where: { conversationId, status: "OPEN" }, data: { status: "DISMISSED", resolvedAt: now } }),
    db.safetyAlert.updateMany({ where: { conversationId, status: "OPEN" }, data: { status: "DISMISSED", resolvedAt: now } }),
  ]);
  redirect(back(form));
}

/**
 * Bloqueia a conta: não entra mais, não manda mensagens e os anúncios ativos são pausados.
 * Denúncias e alertas abertos contra essa pessoa ficam como "providência tomada".
 */
export async function blockUser(userId: string, form: FormData) {
  await requireAdmin();
  const reason = String(form.get("reason") ?? "").trim().slice(0, 300);
  if (!reason) redirect(`${back(form)}${back(form).includes("?") ? "&" : "?"}error=reason`);
  const now = new Date();
  await db.$transaction([
    db.user.update({ where: { id: userId }, data: { blockedAt: now, blockedReason: reason } }),
    db.ad.updateMany({ where: { sellerId: userId, status: "ACTIVE" }, data: { status: "PAUSED" } }),
    db.chatReport.updateMany({ where: { reportedId: userId, status: "OPEN" }, data: { status: "ACTIONED", resolvedAt: now, resolution: `Blocked: ${reason}` } }),
    db.safetyAlert.updateMany({ where: { senderId: userId, status: "OPEN" }, data: { status: "ACTIONED", resolvedAt: now } }),
  ]);
  revalidatePath("/", "layout");
  redirect(back(form));
}

/** Desbloqueia. Os anúncios continuam pausados: a pessoa reativa no painel dela. */
export async function unblockUser(userId: string, form: FormData) {
  await requireAdmin();
  await db.user.update({ where: { id: userId }, data: { blockedAt: null, blockedReason: null } });
  revalidatePath("/", "layout");
  redirect(back(form));
}
