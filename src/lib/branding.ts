"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "./db";
import { currentUserId, isAdmin } from "./auth";
import type { FormState } from "./actions";

/** Tamanho máximo da imagem já decodificada. O navegador reduz antes de enviar. */
const MAX_BYTES = 1.5 * 1024 * 1024;
const SOURCES = ["UPLOAD", "EDITOR", "CANVA"] as const;

/** Confere que os bytes são mesmo PNG, JPEG ou WEBP (não confia só no tipo declarado). */
function sniff(buf: Buffer): string | null {
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.length > 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  return null;
}

async function myStore(next: string) {
  const userId = await currentUserId();
  if (!userId) redirect(`/login?next=${encodeURIComponent(next)}`);
  const store = await db.store.findUnique({ where: { userId } });
  if (!store) redirect("/seller/verify");
  return store;
}

/** Vendedor envia um logo ou business card. Fica PENDENTE até o admin aprovar. */
export async function submitBrandAsset(_: FormState, form: FormData): Promise<FormState> {
  const store = await myStore("/store/branding");
  const kind = form.get("kind") === "CARD" ? "CARD" : "LOGO";
  const source = String(form.get("source"));
  if (!(SOURCES as readonly string[]).includes(source)) return { error: "Unknown source." };
  const m = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(String(form.get("image") ?? ""));
  if (!m) return { error: "Please choose a PNG, JPG or WEBP image." };
  const data = Buffer.from(m[2], "base64");
  if (data.length > MAX_BYTES) return { error: "That image is too big. Please use one under 1.5 MB." };
  const mime = sniff(data);
  if (!mime) return { error: "That file doesn't look like a valid image." };

  // Um pedido pendente por tipo: o novo substitui o anterior.
  await db.brandAsset.deleteMany({ where: { storeId: store.id, kind, status: "PENDING" } });
  await db.brandAsset.create({ data: { storeId: store.id, kind, source, mime, data } });
  revalidatePath("/store/branding");
  revalidatePath("/admin/branding");
  return { ok: kind === "LOGO" ? "Logo sent! We'll check it and it goes live on your store once approved." : "Business card sent! It shows on your store once approved." };
}

/** Vendedor cancela um envio pendente. */
export async function withdrawBrandAsset(id: string) {
  const store = await myStore("/store/branding");
  await db.brandAsset.deleteMany({ where: { id, storeId: store.id, status: "PENDING" } });
  revalidatePath("/store/branding");
}

/** Vendedor tira o logo ou o cartão da loja (volta para as iniciais). */
export async function removeBrandImage(kind: "LOGO" | "CARD") {
  const store = await myStore("/store/branding");
  await db.store.update({ where: { id: store.id }, data: kind === "LOGO" ? { logoUrl: null } : { cardUrl: null } });
  revalidatePath("/store/branding");
  revalidatePath(`/store/${store.slug}`);
}

const contactSchema = z.object({
  cardPhone: z.string().trim().max(30).optional().transform((v) => v || null),
  cardEmail: z.string().trim().max(120).optional().transform((v) => v || null).refine((v) => v === null || z.string().email().safeParse(v).success, "Invalid email."),
});

/** Contato que aparece no business card digital. */
export async function updateCardDetails(_: FormState, form: FormData): Promise<FormState> {
  const store = await myStore("/store/branding");
  const parsed = contactSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check your details." };
  await db.store.update({ where: { id: store.id }, data: parsed.data });
  revalidatePath(`/store/${store.slug}/card`);
  return { ok: "Card details saved." };
}

/** Admin aprova ou recusa. Ao aprovar, a imagem entra na loja na hora. */
export async function reviewBrandAsset(id: string, approve: boolean, form: FormData) {
  if (!(await isAdmin())) redirect("/");
  const asset = await db.brandAsset.findUnique({ where: { id }, include: { store: true } });
  if (!asset || asset.status !== "PENDING") return;
  const notes = String(form.get("notes") ?? "").trim().slice(0, 300) || null;
  await db.brandAsset.update({ where: { id }, data: { status: approve ? "APPROVED" : "REJECTED", notes, reviewedAt: new Date() } });
  if (approve) {
    const url = `/logo/${id}`;
    await db.store.update({ where: { id: asset.storeId }, data: asset.kind === "LOGO" ? { logoUrl: url } : { cardUrl: url } });
    revalidatePath(`/store/${asset.store.slug}`);
    revalidatePath("/");
  }
  revalidatePath("/admin/branding");
}
