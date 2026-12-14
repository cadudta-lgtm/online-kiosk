import { db } from "@/lib/db";
import { currentUserId, isAdmin } from "@/lib/auth";

/** Entrega a imagem de um logo/business card. Público só depois de aprovado; antes, só o dono e o admin veem. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const asset = await db.brandAsset.findUnique({ where: { id }, include: { store: { select: { userId: true } } } });
  if (!asset) return new Response("Not found", { status: 404 });
  const approved = asset.status === "APPROVED";
  if (!approved) {
    const me = await currentUserId();
    if (me !== asset.store.userId && !(await isAdmin())) return new Response("Not found", { status: 404 });
  }
  return new Response(new Uint8Array(asset.data), {
    headers: {
      "Content-Type": asset.mime,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": approved ? "public, max-age=31536000, immutable" : "private, no-store",
    },
  });
}
