"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "./db";
import { currentUserId, isAdmin, signIn, signOut } from "./auth";
import { MAX_PHOTOS, MIN_PHOTOS, STORE_PALETTE } from "./categories";
import { evidenceHash, newDealCode } from "./deals";
import { slugify } from "./format";

export type FormState = { error?: string; ok?: string } | undefined;

async function requireUser(next: string) {
  const id = await currentUserId();
  if (!id) redirect(`/login?next=${encodeURIComponent(next)}`);
  return id;
}

// ---------- Login ----------

export async function loginGoogle(form: FormData) {
  const next = String(form.get("next") || "/");
  await signIn("google", { redirectTo: next.startsWith("/") ? next : "/" });
}

export async function loginDev(form: FormData) {
  const next = String(form.get("next") || "/");
  await signIn("dev", { email: form.get("email"), redirectTo: next.startsWith("/") ? next : "/" });
}

export async function logout() {
  await signOut({ redirectTo: "/" });
}

// ---------- Verificação do vendedor ----------

const onlyDigits = (s: string) => s.replace(/\D/g, "");

/** NZBN: 13 dígitos começando com 94, com dígito verificador GS1. */
function validNzbn(n: string) {
  if (!/^94\d{11}$/.test(n)) return false;
  const sum = n.slice(0, 12).split("").reduce((acc, d, i) => acc + Number(d) * (i % 2 === 0 ? 1 : 3), 0);
  return (10 - (sum % 10)) % 10 === Number(n[12]);
}

/** Celular da NZ (02x) em qualquer formato → +642xxxxxxx. Retorna null se inválido. */
function nzMobile(raw: string) {
  let d = onlyDigits(raw);
  if (d.startsWith("64")) d = d.slice(2);
  if (d.startsWith("0")) d = d.slice(1);
  return /^2\d{7,9}$/.test(d) ? `+64${d}` : null;
}

const verificationSchema = z.object({
  fullName: z.string().trim().min(5, "Informe o nome completo."),
  idType: z.enum(["DRIVER_LICENCE", "PASSPORT"], { message: "Escolha o tipo de documento." }),
  document: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{6,9}$/, "Número do documento inválido."),
  nzbn: z.string().optional().transform((v) => (v ? onlyDigits(v) : null)).refine((v) => v === null || validNzbn(v), "NZBN inválido (13 dígitos)."),
  phone: z.string().transform((v) => nzMobile(v) ?? "").refine((v) => v !== "", "Celular da NZ inválido (ex.: 021 123 4567)."),
  birthDate: z.coerce.date().refine((d) => {
    const age = (Date.now() - d.getTime()) / (365.25 * 24 * 3600 * 1000);
    return age >= 18 && age < 120;
  }, "É preciso ter 18 anos ou mais."),
  address: z.string().trim().min(10, "Informe o endereço completo.").refine((a) => /\b\d{4}\b/.test(a), "Inclua o postcode (4 dígitos)."),
  docFrontUrl: z.string().url("Envie a frente do documento."),
  docBackUrl: z.string().url("Envie o verso do documento."),
  selfieUrl: z.string().url("Envie a selfie com o documento."),
  storeName: z.string().trim().min(2, "Dê um nome para a sua loja."),
  segment: z.string().optional(),
});

export async function submitVerification(_: FormState, form: FormData): Promise<FormState> {
  const userId = await requireUser("/seller/verify");
  const parsed = verificationSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Confira os dados." };
  const { storeName, segment, ...v } = parsed.data;
  const taken = await db.sellerVerification.findFirst({ where: { idType: v.idType, document: v.document, userId: { not: userId }, status: { not: "REJECTED" } } });
  if (taken) return { error: "Este documento já está ligado a outra conta." };

  const autoApprove = process.env.AUTO_APPROVE_SELLERS === "true";
  await db.sellerVerification.upsert({
    where: { userId },
    update: { ...v, status: autoApprove ? "APPROVED" : "PENDING", reviewedAt: autoApprove ? new Date() : null, notes: null },
    create: { ...v, userId, status: autoApprove ? "APPROVED" : "PENDING", reviewedAt: autoApprove ? new Date() : null },
  });

  const existing = await db.store.findUnique({ where: { userId } });
  if (!existing) {
    let slug = slugify(storeName);
    if (await db.store.findUnique({ where: { slug } })) slug = `${slug}-${userId.slice(-5)}`;
    await db.store.create({ data: { userId, slug, name: storeName, segment: segment || null } });
  }
  redirect("/seller/verify");
}

export async function reviewVerification(id: string, approve: boolean) {
  if (!(await isAdmin())) redirect("/");
  await db.sellerVerification.update({ where: { id }, data: { status: approve ? "APPROVED" : "REJECTED", reviewedAt: new Date() } });
  revalidatePath("/admin/verifications");
}

// ---------- Loja personalizada ----------

const handle = z.string().trim().max(200).optional().transform((v) => v || null);
const storeSchema = z.object({
  name: z.string().trim().min(2).max(60),
  description: z.string().trim().max(1000).optional(),
  logoUrl: z.string().url().optional().or(z.literal("")).transform((v) => v || null),
  segment: z.string().optional().transform((v) => v || null),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Cor inválida."),
  darkText: z.string().optional().transform((v) => v === "on"),
  website: handle, instagram: handle, facebook: handle, whatsapp: handle, tiktok: handle, youtube: handle, linkedin: handle,
});

export async function updateStore(_: FormState, form: FormData): Promise<FormState> {
  const userId = await requireUser("/store/settings");
  const raw = Object.fromEntries(form) as Record<string, string>;
  // A cor vem da paleta (palette) ou do seletor livre com a cor do logo (customColor).
  raw.color = raw.palette && raw.palette !== "custom" ? raw.palette : raw.customColor;
  const parsed = storeSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Confira os dados." };
  if (raw.palette && raw.palette !== "custom" && !STORE_PALETTE.includes(raw.palette as never)) return { error: "Cor inválida." };
  const store = await db.store.update({ where: { userId }, data: { ...parsed.data, description: parsed.data.description ?? null } });
  revalidatePath(`/store/${store.slug}`);
  return { ok: "Loja atualizada." };
}

// ---------- Anúncios ----------

const adSchema = z.object({
  kind: z.enum(["PRODUCT", "SERVICE"]),
  title: z.string().min(5).max(120),
  description: z.string().min(30, "A descrição precisa de pelo menos 30 caracteres.").max(5000),
  price: z.string().regex(/^\d+([.,]\d{1,2})?$/, "Preço inválido."),
  condition: z.enum(["NEW", "USED"]),
  city: z.string().min(2),
  categoryId: z.string().min(1),
  images: z.string(),
});

export async function createAd(_: FormState, form: FormData): Promise<FormState> {
  const userId = await requireUser("/sell");
  const v = await db.sellerVerification.findUnique({ where: { userId } });
  if (v?.status !== "APPROVED") redirect("/seller/verify");
  const data = adSchema.safeParse(Object.fromEntries(form));
  if (!data.success) return { error: data.error.issues[0]?.message ?? "Confira os campos do anúncio." };
  // TODO: trocar por upload real (ex.: Supabase Storage). Por enquanto, uma URL de foto por linha.
  const images = data.data.images.split("\n").map((s) => s.trim()).filter((s) => /^https?:\/\//.test(s));
  if (images.length < MIN_PHOTOS) return { error: `Adicione pelo menos ${MIN_PHOTOS} fotos (você enviou ${images.length}).` };
  const ad = await db.ad.create({
    data: {
      kind: data.data.kind,
      title: data.data.title,
      description: data.data.description,
      priceCents: Math.round(Number(data.data.price.replace(",", ".")) * 100),
      condition: data.data.condition,
      city: data.data.city,
      categoryId: data.data.categoryId,
      images: images.slice(0, MAX_PHOTOS),
      sellerId: userId,
    },
  });
  redirect(`/listing/${ad.id}`);
}

// ---------- Chat ----------

/** Abre (ou reaproveita) a conversa entre o comprador logado e o vendedor do anúncio. */
export async function startConversation(adId: string) {
  const userId = await requireUser(`/listing/${adId}`);
  const ad = await db.ad.findUniqueOrThrow({ where: { id: adId } });
  if (ad.sellerId === userId) redirect("/messages");
  const conv = await db.conversation.upsert({
    where: { adId_buyerId: { adId, buyerId: userId } },
    update: {},
    create: { adId, buyerId: userId, sellerId: ad.sellerId },
  });
  redirect(`/messages/${conv.id}`);
}

// ---------- Recibo (negócio fechado) ----------

export async function createDeal(_: FormState, form: FormData): Promise<FormState> {
  const conversationId = String(form.get("conversationId"));
  const userId = await requireUser(`/messages/${conversationId}`);
  const conv = await db.conversation.findUnique({
    where: { id: conversationId },
    include: { ad: true, messages: { orderBy: { createdAt: "asc" } } },
  });
  if (!conv || (conv.buyerId !== userId && conv.sellerId !== userId)) return { error: "Conversa não encontrada." };
  const price = String(form.get("amount") ?? "").replace(/\./g, "").replace(",", ".");
  const amountCents = Math.round(Number(price) * 100);
  if (!Number.isFinite(amountCents) || amountCents <= 0) return { error: "Informe o valor combinado." };

  // Evidência mínima de negociação: as duas partes precisam ter conversado pela plataforma.
  const fromBuyer = conv.messages.filter((m) => m.senderId === conv.buyerId).length;
  const fromSeller = conv.messages.filter((m) => m.senderId === conv.sellerId).length;
  if (fromBuyer < 1 || fromSeller < 1 || conv.messages.length < 3)
    return { error: "Para gerar o recibo, comprador e vendedor precisam ter conversado aqui no chat." };

  const open = await db.deal.findFirst({ where: { conversationId, OR: [{ buyerConfirmedAt: null }, { sellerConfirmedAt: null }] } });
  if (open) redirect(`/receipt/${open.code}`);

  const deal = await db.deal.create({
    data: {
      code: newDealCode(),
      conversationId,
      adId: conv.adId,
      buyerId: conv.buyerId,
      sellerId: conv.sellerId,
      amountCents,
      messageCount: conv.messages.length,
      evidenceHash: evidenceHash(conv.messages),
      // Quem gera o recibo já confirma o seu lado.
      ...(userId === conv.buyerId ? { buyerConfirmedAt: new Date() } : { sellerConfirmedAt: new Date() }),
    },
  });
  redirect(`/receipt/${deal.code}`);
}

export async function confirmDeal(code: string) {
  const userId = await requireUser(`/receipt/${code}`);
  const deal = await db.deal.findUnique({ where: { code } });
  if (!deal) redirect("/verify");
  if (userId === deal.buyerId && !deal.buyerConfirmedAt) await db.deal.update({ where: { code }, data: { buyerConfirmedAt: new Date() } });
  if (userId === deal.sellerId && !deal.sellerConfirmedAt) await db.deal.update({ where: { code }, data: { sellerConfirmedAt: new Date() } });
  revalidatePath(`/receipt/${code}`);
}

// ---------- Avaliações ----------

export async function submitReview(_: FormState, form: FormData): Promise<FormState> {
  const code = String(form.get("code"));
  const userId = await requireUser(`/receipt/${code}`);
  const deal = await db.deal.findUnique({ where: { code } });
  if (!deal || !deal.buyerConfirmedAt || !deal.sellerConfirmedAt) return { error: "Só é possível avaliar depois que os dois confirmarem o negócio." };
  if (userId !== deal.buyerId && userId !== deal.sellerId) return { error: "Você não participou deste negócio." };
  const rating = Number(form.get("rating"));
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { error: "Escolha de 1 a 5 estrelas." };
  const comment = String(form.get("comment") ?? "").trim().slice(0, 1000) || null;
  const targetId = userId === deal.buyerId ? deal.sellerId : deal.buyerId;
  await db.review.upsert({
    where: { dealId_authorId: { dealId: deal.id, authorId: userId } },
    update: { rating, comment },
    create: { dealId: deal.id, adId: deal.adId, authorId: userId, targetId, rating, comment },
  });
  revalidatePath(`/receipt/${code}`);
  return { ok: "Obrigado pela avaliação!" };
}
