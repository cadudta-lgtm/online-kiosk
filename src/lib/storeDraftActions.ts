"use server";

// Lojas prontas para fornecedores: ações do admin (montar, registrar o "sim", convidar, cancelar, apagar)
// e do dono (aceitar ou recusar). Regras em src/lib/storeDrafts.ts.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "./db";
import { auth, currentUserId, isAdmin } from "./auth";
import { STORE_SEGMENTS, MAX_PHOTOS, MIN_PHOTOS, STORE_PALETTE } from "./categories";
import { slugify } from "./format";
import { isOwnListingPhoto } from "./storage";
import { LEGAL } from "./legal";
import {
  CONSENT_METHODS, INVITE_DAYS, MAX_SERVICES, addHistory, findInvite, inviteEmail, newInviteToken, newPreviewKey, normEmail, readServices, type DraftService,
} from "./storeDrafts";
import type { FormState } from "./actions";

async function requireAdmin() {
  if (!(await isAdmin())) redirect("/");
  const s = await auth();
  return { email: s!.user!.email!.toLowerCase(), id: s!.user!.id, name: s!.user!.name ?? "The Kiosk team" };
}

const opt = (max: number) => z.string().trim().max(max).optional().transform((v) => v || null);

const draftSchema = z.object({
  ownerEmail: z.string().trim().toLowerCase().email("Enter the owner's email address."),
  contactName: opt(80),
  name: z.string().trim().min(2, "Business name is too short.").max(60),
  description: opt(1000),
  segment: z.string().optional().transform((v) => (v && STORE_SEGMENTS.some((c) => c.slug === v) ? v : null)),
  city: opt(60),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Invalid colour."),
  darkText: z.string().optional().transform((v) => v === "on"),
  website: opt(200), instagram: opt(200), facebook: opt(200), whatsapp: opt(200), tiktok: opt(200), youtube: opt(200), linkedin: opt(200),
  cardPhone: opt(30), cardEmail: opt(120), cardTagline: opt(80),
});

/** Criar ou salvar o rascunho. Só enquanto ninguém aceitou. Fotos: só as enviadas por este admin ou que já estavam no rascunho. */
export async function saveStoreDraft(id: string | null, _: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const raw = Object.fromEntries(form) as Record<string, string>;
  raw.color = raw.palette && raw.palette !== "custom" ? raw.palette : raw.customColor || "#0F3B47";
  if (raw.palette && raw.palette !== "custom" && !STORE_PALETTE.includes(raw.palette as never)) return { error: "Invalid colour." };
  const parsed = draftSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check the details." };

  const existing = id ? await db.storeDraft.findUnique({ where: { id } }) : null;
  if (id && !existing) return { error: "This draft no longer exists." };
  if (existing && !["DRAFT", "INVITED"].includes(existing.status)) return { error: "This store was already accepted, declined or deleted, so it can't be edited here." };
  const known = new Set([existing?.logoUrl, ...readServices(existing?.services).flatMap((s) => s.photos)].filter(Boolean) as string[]);
  const okPhoto = (u: string) => isOwnListingPhoto(u, admin.id) || known.has(u);
  const photos = (v?: string) => [...new Set((v ?? "").split("\n").map((s) => s.trim()).filter(okPhoto))];

  const logoUrl = photos(raw.logo)[0] ?? null;
  // Item que já estava no rascunho com as mesmas fotos (ex.: catálogo montado pela equipe) pode ser salvo com menos fotos.
  const samePhotos = (list: string[]) => list.length > 0 && readServices(existing?.services).some((s) => s.photos.join() === list.join());
  const services: DraftService[] = [];
  for (let i = 1; i <= MAX_SERVICES; i++) {
    const title = (raw[`s${i}_title`] ?? "").trim();
    if (!title) continue;
    const s: DraftService = {
      kind: raw[`s${i}_kind`] === "PRODUCT" ? "PRODUCT" : "SERVICE",
      title,
      description: (raw[`s${i}_description`] ?? "").trim(),
      price: (raw[`s${i}_price`] ?? "").replace(/[\s,$]/g, ""),
      categoryId: raw[`s${i}_category`] ?? "",
      photos: photos(raw[`s${i}_photos`]).slice(0, MAX_PHOTOS),
    };
    if (title.length < 5 || title.length > 120) return { error: `Item ${i}: the title needs 5 to 120 characters.` };
    if (s.description.length < 30) return { error: `Item ${i}: the description needs at least 30 characters.` };
    if (!/^\d+(\.\d{1,2})?$/.test(s.price)) return { error: `Item ${i}: invalid price (e.g. 80.00, or 0 for "ask for a quote").` };
    if (s.photos.length < MIN_PHOTOS && !samePhotos(s.photos)) return { error: `Item ${i}: add at least ${MIN_PHOTOS} photos (it has ${s.photos.length}).` };
    const cat = await db.category.findUnique({ where: { id: s.categoryId }, select: { slug: true } });
    if (!cat || cat.slug === "vehicles") return { error: `Item ${i}: choose a category.` };
    services.push(s);
  }

  const data = { ...parsed.data, logoUrl, services: services as unknown as object };
  // Mudou o e-mail do dono? O link antigo deixa de valer (ele era para outra pessoa).
  const emailChanged = existing && existing.ownerEmail !== data.ownerEmail;
  if (existing) {
    await db.storeDraft.update({
      where: { id: existing.id },
      data: {
        ...data,
        ...(emailChanged ? { status: "DRAFT", tokenHash: null, expiresAt: null, previewKey: null, consentAt: null, consentMethod: null, consentNote: null } : {}),
        history: addHistory(existing.history, admin.email, emailChanged ? `Edited; owner email changed to ${data.ownerEmail} (old links and consent cleared)` : "Edited"),
      },
    });
    revalidatePath(`/admin/stores/${existing.id}`);
    return { ok: emailChanged ? "Saved. The owner email changed, so record their yes again and create a new link." : "Saved. Nothing is public." };
  }
  const draft = await db.storeDraft.create({
    data: { ...data, slug: slugify(data.name), createdBy: admin.email, history: addHistory([], admin.email, "Created draft") },
  });
  redirect(`/admin/stores/${draft.id}?created=1`);
}

const consentSchema = z.object({
  consentMethod: z.enum(Object.keys(CONSENT_METHODS) as [keyof typeof CONSENT_METHODS], { message: "Say how they said yes." }),
  consentAt: z.coerce.date().refine((d) => d.getTime() <= Date.now() + 864e5 && d.getTime() > Date.now() - 365 * 864e5, "Enter the date they said yes."),
  consentNote: z.string().trim().min(10, "Describe their yes (who, how, and where the message is saved).").max(500),
  confirm: z.literal("on", { errorMap: () => ({ message: "Tick the box to confirm you have their yes in writing." }) }),
});

/** Registrar o "sim" por escrito da empresa. Sem isso, não há convite (Unsolicited Electronic Messages Act 2007). */
export async function recordConsent(id: string, _: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const parsed = consentSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check the details." };
  const d = await db.storeDraft.findUnique({ where: { id } });
  if (!d || !["DRAFT", "INVITED"].includes(d.status)) return { error: "This draft can't be changed any more." };
  const { confirm: _c, ...c } = parsed.data;
  await db.storeDraft.update({
    where: { id },
    data: { ...c, history: addHistory(d.history, admin.email, `Recorded consent (${c.consentMethod}, ${c.consentAt.toISOString().slice(0, 10)}): ${c.consentNote}`) },
  });
  revalidatePath(`/admin/stores/${id}`);
  return { ok: "Consent recorded." };
}

export type InviteState = { error?: string; link?: string; subject?: string; body?: string; to?: string } | undefined;

/** Gera um link NOVO (o anterior para de funcionar). O link aparece uma única vez: no banco fica só o hash. */
export async function createInvite(id: string, _: InviteState): Promise<InviteState> {
  const admin = await requireAdmin();
  const d = await db.storeDraft.findUnique({ where: { id } });
  if (!d || !["DRAFT", "INVITED"].includes(d.status)) return { error: "This draft can't be sent any more." };
  if (!d.consentAt) return { error: "First record how and when they said yes (step 2)." };
  const { token, hash } = newInviteToken();
  const expiresAt = new Date(Date.now() + INVITE_DAYS * 864e5);
  await db.storeDraft.update({
    where: { id },
    data: { status: "INVITED", tokenHash: hash, invitedAt: new Date(), expiresAt, history: addHistory(d.history, admin.email, d.tokenHash ? "Created a new invite link (old link stopped working)" : "Created invite link") },
  });
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const link = `${proto}://${host}/claim/${token}`;
  const mail = inviteEmail({ contactName: d.contactName, storeName: d.name, link, expiresAt, ownerEmail: d.ownerEmail, sender: { name: admin.name, email: LEGAL.email, entity: LEGAL.entity } });
  revalidatePath(`/admin/stores/${id}`);
  return { link, to: d.ownerEmail, ...mail };
}

/** Cancelar o link: a loja continua como rascunho, invisível. */
export async function revokeInvite(id: string) {
  const admin = await requireAdmin();
  const d = await db.storeDraft.findUnique({ where: { id } });
  if (!d || d.status !== "INVITED") return;
  await db.storeDraft.update({ where: { id }, data: { status: "DRAFT", tokenHash: null, expiresAt: null, history: addHistory(d.history, admin.email, "Cancelled the invite link") } });
  revalidatePath(`/admin/stores/${id}`);
}

/** Liga ou desliga o link de prévia do cliente. Ligar de novo cria um link diferente. */
export async function setPreview(id: string, on: boolean) {
  const admin = await requireAdmin();
  const d = await db.storeDraft.findUnique({ where: { id } });
  if (!d || !["DRAFT", "INVITED"].includes(d.status) || !!d.previewKey === on) return;
  await db.storeDraft.update({
    where: { id },
    data: { previewKey: on ? newPreviewKey() : null, history: addHistory(d.history, admin.email, on ? "Created the client preview link" : "Turned off the client preview link") },
  });
  revalidatePath(`/admin/stores/${id}`);
}

const WIPE = {
  description: null, logoUrl: null, website: null, instagram: null, facebook: null, whatsapp: null, tiktok: null, youtube: null, linkedin: null,
  cardPhone: null, cardEmail: null, cardTagline: null, services: [] as unknown as object, tokenHash: null, expiresAt: null, previewKey: null,
};

/** Apagar o rascunho: o conteúdo some; fica só o registro (nome, e-mail, consentimento e histórico). */
export async function deleteDraft(id: string) {
  const admin = await requireAdmin();
  const d = await db.storeDraft.findUnique({ where: { id } });
  if (!d || !["DRAFT", "INVITED"].includes(d.status)) redirect("/admin/stores");
  await db.storeDraft.update({ where: { id }, data: { ...WIPE, status: "REVOKED", history: addHistory(d.history, admin.email, "Deleted the draft (content removed)") } });
  redirect("/admin/stores?deleted=1");
}

/** Dono aceita: precisa estar logado com o MESMO e-mail, confirmado pelo Google. A loja passa para a conta dele. */
export async function acceptStore(token: string, _: FormState, form: FormData): Promise<FormState> {
  const userId = await currentUserId();
  if (!userId) redirect(`/login?next=${encodeURIComponent(`/claim/${token}`)}`);
  const s = await auth();
  const email = normEmail(s?.user?.email ?? "");
  const inv = await findInvite(token);
  if (!inv.draft || inv.error) return { error: "This link is no longer valid. Ask the Kiosk team for a new one." };
  const d = inv.draft;
  if (email !== d.ownerEmail) return { error: "You're signed in with a different email. Sign out and sign in with the email this store was prepared for." };
  if (!s?.user?.emailConfirmed) return { error: "Google hasn't confirmed this email address yet. Sign out, sign in again with Google, and try again." };
  if (form.get("agree") !== "on") return { error: "Tick the box to confirm you represent this business and accept the Terms." };
  if (await db.store.findUnique({ where: { userId }, select: { id: true } }))
    return { error: "Your account already has a Kiosk store. Contact the Kiosk team and we'll move these details into it." };

  const verified = (await db.sellerVerification.findUnique({ where: { userId }, select: { status: true } }))?.status === "APPROVED";
  let slug = slugify(d.slug || d.name);
  if (await db.store.findUnique({ where: { slug }, select: { id: true } })) slug = `${slug}-${userId.slice(-5)}`;
  const services = readServices(d.services);

  const store = await db.$transaction(async (tx) => {
    // Corrida: só um aceite vale (o status muda de INVITED para CLAIMED uma vez).
    const claimed = await tx.storeDraft.updateMany({ where: { id: d.id, status: "INVITED", tokenHash: d.tokenHash }, data: { status: "CLAIMED" } });
    if (claimed.count !== 1) throw new Error("already-claimed");
    const store = await tx.store.create({
      data: {
        userId, slug, name: d.name, description: d.description, segment: d.segment, color: d.color, darkText: d.darkText, logoUrl: d.logoUrl,
        website: d.website, instagram: d.instagram, facebook: d.facebook, whatsapp: d.whatsapp, tiktok: d.tiktok, youtube: d.youtube, linkedin: d.linkedin,
        cardPhone: d.cardPhone, cardEmail: d.cardEmail, cardTagline: d.cardTagline,
      },
    });
    for (const sv of services) {
      await tx.ad.create({
        data: {
          kind: sv.kind ?? "SERVICE", title: sv.title, description: sv.description, priceCents: Math.round(Number(sv.price) * 100), condition: "NEW",
          city: d.city ?? "New Zealand", categoryId: sv.categoryId, images: sv.photos, sellerId: userId, fromDraftId: d.id,
          // Anúncios só aparecem quando o dono passar pela verificação de vendedor.
          status: verified ? "ACTIVE" : "PAUSED",
        },
      });
    }
    if (d.city) await tx.user.update({ where: { id: userId }, data: { city: d.city } });
    await tx.storeDraft.update({
      where: { id: d.id },
      data: {
        // A loja agora está na Store do dono: o rascunho perde a cópia do conteúdo. O hash fica, para o link dizer "já foi usado".
        ...WIPE, tokenHash: d.tokenHash, expiresAt: d.expiresAt,
        claimedById: userId, claimedAt: new Date(), storeId: store.id, ownerAgreedTerms: true,
        history: addHistory(d.history, email, `Owner accepted the store and the Terms (signed in with Google, email verified)${verified ? "" : "; listings wait for seller verification"}`),
      },
    });
    return store;
  }).catch((e) => (e instanceof Error && e.message === "already-claimed" ? null : Promise.reject(e)));
  if (!store) return { error: "This store was already accepted." };
  revalidatePath("/");
  redirect(verified ? `/store/${store.slug}?welcome=1` : "/seller/verify?store=ready");
}

/** Dono recusa (não precisa entrar): o conteúdo é apagado e o link para de funcionar. */
export async function declineStore(token: string) {
  const inv = await findInvite(token);
  if (inv.draft && !inv.error) {
    await db.storeDraft.update({
      where: { id: inv.draft.id },
      data: { ...WIPE, status: "DECLINED", history: addHistory(inv.draft.history, "owner (via invite link)", "Owner declined: content deleted") },
    });
  }
  redirect("/claim/declined");
}

/** Entrou com o e-mail errado: sai e volta para o login, que depois retorna ao convite. */
export async function switchAccountForClaim(token: string) {
  const { signOut } = await import("./auth");
  await signOut({ redirectTo: `/login?next=${encodeURIComponent(`/claim/${token}`)}` });
}
