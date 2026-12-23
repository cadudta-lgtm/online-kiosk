// Lojas prontas para fornecedores: regras e funções que não são server actions.
// O admin monta a loja (StoreDraft) para uma empresa que já disse "sim" por escrito.
// O dono só recebe a loja se entrar com o Google usando o MESMO e-mail, e o Google confirmar que o e-mail é dele.
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { db } from "./db";

export const INVITE_DAYS = 14; // o link do convite vale 14 dias; depois o admin gera outro
export const MAX_SERVICES = 20; // produtos ou serviços que o admin pode deixar prontos (viram anúncios)

export const STATUS_LABEL = {
  DRAFT: "Draft (hidden)",
  INVITED: "Invite sent (hidden)",
  CLAIMED: "Accepted by owner",
  DECLINED: "Declined (deleted)",
  REVOKED: "Deleted",
} as const;

// Rascunhos antigos não têm `kind`: contam como serviço.
export type DraftService = { kind?: "PRODUCT" | "SERVICE"; title: string; description: string; price: string; categoryId: string; photos: string[] };
export type HistoryItem = { at: string; by: string; action: string };

export const CONSENT_METHODS = {
  EMAIL: "They replied yes by email",
  IN_PERSON: "In person (and confirmed in writing)",
  PHONE: "By phone (and confirmed in writing)",
  OTHER: "Other written message (text, Facebook, etc.)",
} as const;

/** Token do link: 32 bytes aleatórios. No banco fica só o hash SHA-256 (quem vê o banco não consegue montar o link). */
export function newInviteToken() {
  const token = randomBytes(32).toString("base64url");
  return { token, hash: hashToken(token) };
}
export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

/**
 * Link de prévia do cliente: `<id>.<assinatura>`. Fica igual durante toda a montagem, e o admin pode copiá-lo de novo quando quiser.
 * O banco guarda só a chave; sem o AUTH_SECRET ninguém monta o link a partir dela.
 */
export const newPreviewKey = () => randomBytes(24).toString("base64url");
export function previewToken(id: string, key: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set");
  return `${id}.${createHmac("sha256", secret).update(`store-preview:${id}:${key}`).digest("base64url")}`;
}

/** Rascunho do link de prévia, ou null se o link foi desligado, é inválido, ou a loja já foi aceita ou apagada. */
export async function findPreview(token: string) {
  const m = /^([a-z0-9]{10,40})\.[A-Za-z0-9_-]{43}$/.exec(token);
  if (!m) return null;
  const draft = await db.storeDraft.findUnique({ where: { id: m[1] } });
  if (!draft?.previewKey || !["DRAFT", "INVITED"].includes(draft.status)) return null;
  return timingSafeEqual(Buffer.from(token), Buffer.from(previewToken(draft.id, draft.previewKey))) ? draft : null;
}

/** j•••@acme.co.nz: mostra só o começo do e-mail para quem ainda não entrou. */
export function maskEmail(email: string) {
  const [user, domain] = email.split("@");
  return `${user.slice(0, 1)}${"•".repeat(Math.max(2, Math.min(6, user.length - 1)))}@${domain}`;
}

export const normEmail = (e: string) => e.trim().toLowerCase();

export function readServices(v: unknown): DraftService[] {
  return Array.isArray(v) ? (v as DraftService[]).filter((s) => s && typeof s.title === "string") : [];
}
export function readHistory(v: unknown): HistoryItem[] {
  return Array.isArray(v) ? (v as HistoryItem[]) : [];
}
export const addHistory = (v: unknown, by: string, action: string) =>
  [...readHistory(v), { at: new Date().toISOString(), by, action }] as unknown as object;

/** Convite válido: status INVITED, não expirou. Devolve o rascunho ou o motivo. */
export async function findInvite(token: string) {
  if (!/^[A-Za-z0-9_-]{30,60}$/.test(token)) return { error: "invalid" as const };
  const draft = await db.storeDraft.findFirst({ where: { tokenHash: hashToken(token) } });
  if (!draft) return { error: "invalid" as const };
  if (draft.status !== "INVITED") return { error: "used" as const, draft };
  if (!draft.expiresAt || draft.expiresAt < new Date()) return { error: "expired" as const, draft };
  return { draft };
}

/** Lojas prontas esperando por este e-mail (para o aviso no painel). Só conta se o Google confirmou o e-mail. */
export async function pendingDraftsFor(email: string | null | undefined, verified: boolean | undefined) {
  if (!email || !verified) return [];
  return db.storeDraft.findMany({
    where: { ownerEmail: normEmail(email), status: "INVITED", expiresAt: { gt: new Date() } },
    select: { id: true, name: true },
  });
}

/** Texto do e-mail de convite (em inglês), com identificação de quem envia e opção de recusa (UEMA 2007). */
export function inviteEmail({ contactName, storeName, link, expiresAt, ownerEmail, sender }: {
  contactName?: string | null; storeName: string; link: string; expiresAt: Date; ownerEmail: string; sender: { name: string; email: string; entity: string };
}) {
  const subject = `Your ${storeName} store on Kiosk is ready to review`;
  const body = `Hi ${contactName || "there"},

Thanks again for saying yes to having ${storeName} on Kiosk. As agreed, I've set up your store page so it's ready to go. It is NOT public yet: nobody can see it until you review it and press "Accept and publish".

1. Open your private link: ${link}
2. Sign in with Google using this email address: ${ownerEmail}
   (If this email isn't a Gmail, you can create a free Google account with it at accounts.google.com, choosing "Use my current email address instead".)
3. Check everything, change anything you like, and press "Accept and publish".

After that the store is yours: you manage it with your own login, and I no longer have access to it. To publish your listings you'll also complete our quick seller verification (photo ID), which keeps scammers off Kiosk.

The link is personal, works only for ${ownerEmail}, and expires on ${expiresAt.toLocaleDateString("en-NZ", { day: "numeric", month: "long", year: "numeric" })}. Please don't forward it.

Changed your mind? Click "No thanks, delete it" on the same page, or just reply "STOP" to this email, and I'll delete everything I prepared and won't contact you again.

Kind regards,
${sender.name}
Kiosk – Where the best deals meet${sender.entity ? `\n${sender.entity}` : ""}${sender.email ? `\n${sender.email}` : ""}`;
  return { subject, body };
}

/**
 * Limpeza prometida na Privacy Policy (seção 7): rascunho nunca aceito perde o conteúdo 90 dias depois do último convite
 * (ou da criação, se nunca foi convidado); o registro de consentimento é apagado 2 anos depois. Roda ao abrir /admin/stores.
 */
export async function purgeStaleDrafts() {
  const d90 = new Date(Date.now() - 90 * 864e5);
  const y2 = new Date(Date.now() - 730 * 864e5);
  const stale = await db.storeDraft.findMany({
    where: { status: { in: ["DRAFT", "INVITED"] }, OR: [{ invitedAt: { lt: d90 } }, { invitedAt: null, createdAt: { lt: d90 } }] },
    select: { id: true, history: true },
  });
  for (const s of stale) {
    await db.storeDraft.update({
      where: { id: s.id },
      data: {
        status: "REVOKED", description: null, logoUrl: null, website: null, instagram: null, facebook: null, whatsapp: null, tiktok: null, youtube: null,
        linkedin: null, cardPhone: null, cardEmail: null, cardTagline: null, services: [] as unknown as object, tokenHash: null, expiresAt: null, previewKey: null,
        history: addHistory(s.history, "system", "Not accepted within 90 days: content deleted (Privacy policy section 7)"),
      },
    });
  }
  await db.storeDraft.deleteMany({ where: { status: { in: ["DECLINED", "REVOKED"] }, updatedAt: { lt: y2 } } });
}
