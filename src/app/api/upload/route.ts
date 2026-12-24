import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { canReview } from "@/lib/dealCheck";
import { db } from "@/lib/db";
import { currentUserId, isAdmin } from "@/lib/auth";
import { FOLDER, MAX_UPLOAD_BYTES, photoUrl, saveFile, sniffImage, type UploadKind } from "@/lib/storage";

export const runtime = "nodejs";

// Recebe UMA imagem já reduzida no navegador e guarda no armazenamento.
// kind=listing → foto de anúncio (só vendedor aprovado, ou o admin montando uma loja pronta); kind=review → foto de avaliação; kind=id → documento/selfie da verificação.
export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "Please log in again." }, { status: 401 });

  const form = await req.formData().catch(() => null);
  const kind = form?.get("kind") as UploadKind | null;
  const file = form?.get("file");
  if (!form || (kind !== "listing" && kind !== "id" && kind !== "review") || !(file instanceof Blob))
    return NextResponse.json({ error: "No photo received." }, { status: 400 });
  if (file.size > MAX_UPLOAD_BYTES) return NextResponse.json({ error: "This photo is too big (max 4 MB)." }, { status: 413 });

  // Admin também envia fotos: é ele quem monta as lojas prontas para fornecedores (/admin/stores).
  if (kind === "listing" && !(await isAdmin())) {
    const v = await db.sellerVerification.findUnique({ where: { userId }, select: { status: true } });
    if (v?.status !== "APPROVED") return NextResponse.json({ error: "Only verified sellers can upload listing photos." }, { status: 403 });
  }

  if (kind === "review") {
    // Só quem tem um negócio confirmado pelos dois lados pode avaliar (e, portanto, mandar fotos).
    // (Kiosk Assistant: também vale o recibo confirmado só pelo comprador, depois de 7 dias sem resposta do vendedor, ou pelo admin.)
    const deals = await db.deal.findMany({
      where: { AND: [{ OR: [{ buyerId: userId }, { sellerId: userId }] }, { OR: [{ buyerConfirmedAt: { not: null } }, { resolution: "HAPPENED" }] }] },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    if (!deals.some((d) => canReview(d, userId))) return NextResponse.json({ error: "You can add photos once you have a confirmed deal to review." }, { status: 403 });
  }

  const data = new Uint8Array(await file.arrayBuffer());
  const img = sniffImage(data);
  if (!img) return NextResponse.json({ error: "That file isn't a photo (use JPG, PNG or WEBP)." }, { status: 415 });

  const pathname = `${FOLDER[kind]}/${userId}/${Date.now().toString(36)}-${randomBytes(9).toString("base64url")}.${img.ext}`;
  try {
    await saveFile(pathname, data, img.type);
  } catch (e) {
    console.error("upload failed", e);
    return NextResponse.json({ error: "Upload failed. Please try again." }, { status: 502 });
  }
  // Foto de anúncio: devolve o endereço público. Documento: só o caminho (fica privado).
  return NextResponse.json(kind === "id" ? { url: pathname } : { url: photoUrl(pathname) });
}
