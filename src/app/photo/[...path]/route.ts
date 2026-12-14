import { readFileStream } from "@/lib/storage";

export const runtime = "nodejs";

// Fotos dos anúncios e das avaliações (públicas). Cada arquivo tem nome único e nunca muda: cache de 1 ano na CDN.
export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const pathname = (await params).path.join("/");
  if (!pathname.startsWith("listings/") && !pathname.startsWith("reviews/")) return new Response("Not found", { status: 404 });
  const file = await readFileStream(pathname);
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(file.body as BodyInit, {
    headers: { "Content-Type": file.type, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
  });
}
