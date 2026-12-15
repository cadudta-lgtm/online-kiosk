"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "./db";
import { currentUserId, isAdmin, signIn, signOut } from "./auth";
import { MAX_PHOTOS, MIN_PHOTOS, STORE_PALETTE } from "./categories";
import { slugify } from "./format";
import { isOwnIdFile, isOwnListingPhoto } from "./storage";
import { BOOST_DAYS, DEAL_HOURS, MAX_ACTIVE_BOOSTS, isBoosted } from "./promo";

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
  fullName: z.string().trim().min(5, "Enter your full legal name."),
  idType: z.enum(["DRIVER_LICENCE", "PASSPORT"], { message: "Escolha o tipo de documento." }),
  document: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{6,9}$/, "Invalid licence or passport number."),
  nzbn: z.string().optional().transform((v) => (v ? onlyDigits(v) : null)).refine((v) => v === null || validNzbn(v), "Invalid NZBN (13 digits)."),
  phone: z.string().transform((v) => nzMobile(v) ?? "").refine((v) => v !== "", "Invalid NZ mobile number (e.g. 021 123 4567)."),
  birthDate: z.coerce.date().refine((d) => {
    const age = (Date.now() - d.getTime()) / (365.25 * 24 * 3600 * 1000);
    return age >= 18 && age < 120;
  }, "You must be 18 or older."),
  address: z.string().trim().min(10, "Enter your full address.").refine((a) => /\b\d{4}\b/.test(a), "Include your 4-digit postcode."),
  docFrontUrl: z.string().min(1, "Upload a photo of the front of your ID."),
  docBackUrl: z.string().optional().transform((v) => v ?? ""), // passaporte não tem verso
  selfieUrl: z.string().min(1, "Upload a selfie holding your ID."),
  // Pessoa física vende pelo painel (perfil simples, tipo Facebook); só empresa/profissional ganha página de loja.
  sellerType: z.enum(["PRIVATE", "BUSINESS"]).default("PRIVATE"),
  storeName: z.string().trim().optional().transform((v) => v || ""),
  segment: z.string().optional(),
});

export async function submitVerification(_: FormState, form: FormData): Promise<FormState> {
  const userId = await requireUser("/seller/verify");
  const parsed = verificationSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check your details." };
  const { storeName, segment, sellerType, ...v } = parsed.data;
  const existingStore = await db.store.findUnique({ where: { userId }, select: { id: true } });
  if (sellerType === "BUSINESS" && !existingStore && storeName.length < 2) return { error: "Give your store or business a name." };
  // Só aceita arquivos enviados por este usuário (armazenamento privado).
  if (v.idType === "PASSPORT") v.docBackUrl = "";
  else if (!v.docBackUrl) return { error: "Upload a photo of the back of your driver licence." };
  if (![v.docFrontUrl, v.selfieUrl, ...(v.docBackUrl ? [v.docBackUrl] : [])].every((p) => isOwnIdFile(p, userId)))
    return { error: "Please upload your ID photos again." };
  const taken = await db.sellerVerification.findFirst({ where: { idType: v.idType, document: v.document, userId: { not: userId }, status: { not: "REJECTED" } } });
  if (taken) return { error: "This ID is already linked to another account." };

  const autoApprove = process.env.AUTO_APPROVE_SELLERS === "true";
  await db.sellerVerification.upsert({
    where: { userId },
    update: { ...v, status: autoApprove ? "APPROVED" : "PENDING", reviewedAt: autoApprove ? new Date() : null, notes: null },
    create: { ...v, userId, status: autoApprove ? "APPROVED" : "PENDING", reviewedAt: autoApprove ? new Date() : null },
  });

  if (sellerType === "BUSINESS" && !existingStore) await createStoreFor(userId, storeName, segment);
  redirect("/seller/verify");
}

async function createStoreFor(userId: string, name: string, segment?: string | null) {
  let slug = slugify(name);
  if (await db.store.findUnique({ where: { slug } })) slug = `${slug}-${userId.slice(-5)}`;
  return db.store.create({ data: { userId, slug, name, segment: segment || null } });
}

// Pessoa física que virou profissional: abre a página de loja depois (precisa estar verificado).
const openStoreSchema = z.object({ storeName: z.string().trim().min(2, "Give your store or business a name.").max(60), segment: z.string().optional() });
export async function openStore(_: FormState, form: FormData): Promise<FormState> {
  const userId = await requireUser("/store/open");
  const v = await db.sellerVerification.findUnique({ where: { userId }, select: { status: true } });
  if (v?.status !== "APPROVED") redirect("/seller/verify");
  const parsed = openStoreSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check the details." };
  if (!(await db.store.findUnique({ where: { userId }, select: { id: true } }))) await createStoreFor(userId, parsed.data.storeName, parsed.data.segment);
  redirect("/store/settings");
}

export async function reviewVerification(id: string, approve: boolean) {
  if (!(await isAdmin())) redirect("/");
  const v = await db.sellerVerification.update({ where: { id }, data: { status: approve ? "APPROVED" : "REJECTED", reviewedAt: new Date() } });
  // Loja pronta (StoreDraft) aceita antes da verificação: os serviços que o admin deixou prontos entram no ar agora.
  if (approve) await db.ad.updateMany({ where: { sellerId: v.userId, fromDraftId: { not: null }, status: "PAUSED" }, data: { status: "ACTIVE" } });
  revalidatePath("/admin/verifications");
}

// ---------- Loja personalizada ----------

const handle = z.string().trim().max(200).optional().transform((v) => v || null);
// O logo não é editado aqui: passa pela aprovação do admin (ver src/lib/branding.ts).
const storeSchema = z.object({
  name: z.string().trim().min(2).max(60),
  description: z.string().trim().max(1000).optional(),
  segment: z.string().optional().transform((v) => v || null),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Invalid colour."),
  darkText: z.string().optional().transform((v) => v === "on"),
  website: handle, instagram: handle, facebook: handle, whatsapp: handle, tiktok: handle, youtube: handle, linkedin: handle,
  couponCode: z.string().trim().toUpperCase().optional().transform((v) => v || null)
    .refine((v) => v === null || /^[A-Z0-9]{3,15}$/.test(v), "Coupon code: 3 to 15 letters or numbers (e.g. SAVE10)."),
  couponText: z.string().trim().max(80, "Keep the coupon description under 80 characters.").optional().transform((v) => v || null),
});

export async function updateStore(_: FormState, form: FormData): Promise<FormState> {
  const userId = await requireUser("/store/settings");
  const raw = Object.fromEntries(form) as Record<string, string>;
  // A cor vem da paleta (palette) ou do seletor livre com a cor do logo (customColor).
  raw.color = raw.palette && raw.palette !== "custom" ? raw.palette : raw.customColor;
  const parsed = storeSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check your details." };
  if (raw.palette && raw.palette !== "custom" && !STORE_PALETTE.includes(raw.palette as never)) return { error: "Invalid colour." };
  if (parsed.data.couponCode && !parsed.data.couponText) return { error: "Say what the coupon gives (e.g. 10% off orders over $50)." };
  const store = await db.store.update({ where: { userId }, data: { ...parsed.data, description: parsed.data.description ?? null } });
  revalidatePath("/");
  revalidatePath(`/store/${store.slug}`);
  return { ok: "Store updated." };
}

// ---------- Anúncios ----------

const adSchema = z.object({
  kind: z.enum(["PRODUCT", "SERVICE"]),
  title: z.string().min(5).max(120),
  description: z.string().min(30, "The description needs at least 30 characters.").max(5000),
  price: z.string().transform((v) => v.replace(/[\s,$]/g, "")).pipe(z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid price (e.g. 1400.00).")),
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
  if (!data.success) return { error: data.error.issues[0]?.message ?? "Please check the listing details." };
  // Fotos enviadas pelo próprio vendedor (/api/upload), uma por linha, na ordem escolhida.
  const images = [...new Set(data.data.images.split("\n").map((s) => s.trim()).filter((s) => isOwnListingPhoto(s, userId)))];
  if (images.length < MIN_PHOTOS) return { error: `Add at least ${MIN_PHOTOS} photos (you added ${images.length}).` };
  const cat = await db.category.findUnique({ where: { id: data.data.categoryId }, select: { slug: true } });
  if (!cat) return { error: "Choose a category." };
  if (cat.slug === "vehicles") return { error: "Vehicles have their own form with the plate and specs: go to Sell a vehicle." };
  if (data.data.kind === "SERVICE" && !(await db.store.findUnique({ where: { userId }, select: { id: true } })))
    return { error: "Services are for business and professional accounts. Open your store page first (Dashboard → Open a business store)." };
  const ad = await db.ad.create({
    data: {
      kind: data.data.kind,
      title: data.data.title,
      description: data.data.description,
      priceCents: Math.round(Number(data.data.price) * 100),
      condition: data.data.condition,
      city: data.data.city,
      categoryId: data.data.categoryId,
      images: images.slice(0, MAX_PHOTOS),
      sellerId: userId,
    },
  });
  redirect(`/listing/${ad.id}?new=1`);
}

/** Editar anúncio: mesmos campos e regras da criação; só o dono. */
export async function updateAd(adId: string, _: FormState, form: FormData): Promise<FormState> {
  const { userId, ad } = await ownAd(adId);
  const data = adSchema.safeParse(Object.fromEntries(form));
  if (!data.success) return { error: data.error.issues[0]?.message ?? "Please check the listing details." };
  // Aceita fotos novas do próprio vendedor e as que o anúncio já tinha.
  const images = [...new Set(data.data.images.split("\n").map((s) => s.trim()).filter((s) => isOwnListingPhoto(s, userId) || ad.images.includes(s)))];
  if (images.length < MIN_PHOTOS) return { error: `Add at least ${MIN_PHOTOS} photos (you have ${images.length}).` };
  // Veículo continua em Vehicles (a ficha técnica fica na tabela Vehicle); outros anúncios não entram em Vehicles sem placa.
  const isVehicle = !!(await db.vehicle.findUnique({ where: { adId }, select: { id: true } }));
  const target = await db.category.findUnique({ where: { id: data.data.categoryId }, select: { slug: true } });
  if (!target) return { error: "Choose a category." };
  if (isVehicle && target.slug !== "vehicles") data.data.categoryId = ad.categoryId;
  if (!isVehicle && target.slug === "vehicles") return { error: "Vehicles have their own form with the plate and specs: go to Sell a vehicle." };
  if (data.data.kind === "SERVICE" && ad.kind !== "SERVICE" && !(await db.store.findUnique({ where: { userId }, select: { id: true } })))
    return { error: "Services are for business and professional accounts. Open your store page first (Dashboard → Open a business store)." };
  await db.ad.update({
    where: { id: adId },
    data: {
      kind: data.data.kind,
      title: data.data.title,
      description: data.data.description,
      priceCents: Math.round(Number(data.data.price) * 100),
      condition: data.data.condition,
      city: data.data.city,
      categoryId: data.data.categoryId,
      images: images.slice(0, MAX_PHOTOS),
    },
  });
  revalidatePath("/dashboard");
  redirect(`/listing/${adId}?updated=1`);
}

/** Pausar, reativar ou marcar como vendido. */
export async function setAdStatus(adId: string, status: "ACTIVE" | "PAUSED" | "SOLD") {
  const { userId } = await ownAd(adId);
  // Reativar exige vendedor verificado (serviços de uma loja pronta ficam pausados até a verificação).
  if (status === "ACTIVE" && (await db.sellerVerification.findUnique({ where: { userId }, select: { status: true } }))?.status !== "APPROVED") redirect("/seller/verify");
  await db.ad.update({
    where: { id: adId },
    data: status === "ACTIVE" ? { status } : { status, boostedUntil: null, dealPriceCents: null, dealEndsAt: null },
  });
  revalidatePath("/dashboard");
  revalidatePath(`/listing/${adId}`);
}

/** Excluir: só se o anúncio não tiver recibos (eles sustentam avaliações e o ranking). */
export async function deleteAd(adId: string) {
  await ownAd(adId);
  const deals = await db.deal.count({ where: { adId } });
  if (deals > 0) redirect("/dashboard?err=has-receipts#listings");
  await db.ad.delete({ where: { id: adId } });
  revalidatePath("/dashboard");
  redirect("/dashboard?deleted=1#listings");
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

// Recibos: o Kiosk Assistant (dealCheckActions.ts) cria e confirma os recibos.

// Avaliações: ver reviewActions.ts

// ---------- Ferramentas de venda ----------

async function ownAd(adId: string) {
  const userId = await requireUser(`/listing/${adId}`);
  const ad = await db.ad.findUnique({ where: { id: adId } });
  if (!ad || ad.sellerId !== userId) redirect(`/listing/${adId}`);
  return { userId, ad };
}

/** Impulsionar: o anúncio aparece primeiro nas buscas e na vitrine "Featured" por 7 dias (grátis por enquanto). */
export async function boostAd(adId: string, _: FormState): Promise<FormState> {
  const { userId, ad } = await ownAd(adId);
  const now = new Date();
  if (isBoosted(ad, now)) return { error: `Already boosted until ${ad.boostedUntil!.toLocaleDateString("en-NZ")}.` };
  const active = await db.ad.count({ where: { sellerId: userId, boostedUntil: { gt: now } } });
  if (active >= MAX_ACTIVE_BOOSTS) return { error: `You can boost up to ${MAX_ACTIVE_BOOSTS} listings at a time.` };
  await db.ad.update({ where: { id: adId }, data: { boostedUntil: new Date(now.getTime() + BOOST_DAYS * 864e5) } });
  revalidatePath(`/listing/${adId}`);
  return { ok: `Boosted for ${BOOST_DAYS} days. It now shows first in search and in Featured.` };
}

const dealSchema = z.object({
  price: z.string().transform((v) => v.replace(/[\s,$]/g, "")).pipe(z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid deal price (e.g. 99.00).")),
  hours: z.coerce.number().refine((h) => (DEAL_HOURS as readonly number[]).includes(h), "Pick 24, 48 or 72 hours."),
});

/** Oferta relâmpago: preço com desconto por tempo limitado (até 72h), com contagem regressiva na vitrine. */
export async function setFlashDeal(adId: string, _: FormState, form: FormData): Promise<FormState> {
  const { ad } = await ownAd(adId);
  const parsed = dealSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check the deal." };
  const dealPriceCents = Math.round(Number(parsed.data.price) * 100);
  if (dealPriceCents <= 0 || dealPriceCents > ad.priceCents * 0.95) return { error: "The deal price must be at least 5% below the normal price." };
  await db.ad.update({ where: { id: adId }, data: { dealPriceCents, dealEndsAt: new Date(Date.now() + parsed.data.hours * 36e5) } });
  revalidatePath(`/listing/${adId}`);
  return { ok: `Flash deal is live for ${parsed.data.hours} hours.` };
}

export async function endFlashDeal(adId: string) {
  await ownAd(adId);
  await db.ad.update({ where: { id: adId }, data: { dealPriceCents: null, dealEndsAt: null } });
  revalidatePath(`/listing/${adId}`);
}

/** Favoritar / desfavoritar (coração). */
export async function toggleFavorite(adId: string, back: string) {
  const userId = await requireUser(back.startsWith("/") ? back : "/");
  const key = { userId_adId: { userId, adId } };
  const fav = await db.favorite.findUnique({ where: key });
  if (fav) await db.favorite.delete({ where: key });
  else await db.favorite.create({ data: { userId, adId } });
  revalidatePath(back.startsWith("/") ? back : "/");
  revalidatePath("/saved");
}
