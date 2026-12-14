import { isAdmin } from "@/lib/auth";
import { readFileStream } from "@/lib/storage";

export const runtime = "nodejs";

// Documentos e selfies da verificação: só quem está em ADMIN_EMAILS vê, e nada fica em cache.
export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  if (!(await isAdmin())) return new Response("Not found", { status: 404 });
  const pathname = (await params).path.join("/");
  if (!pathname.startsWith("ids/")) return new Response("Not found", { status: 404 });
  const file = await readFileStream(pathname);
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(file.body as BodyInit, {
    headers: { "Content-Type": file.type, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex" },
  });
}
