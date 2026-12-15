import { headers } from "next/headers";
import { EVENT_TYPES, recordEvent } from "@/lib/analytics";

// Recebe eventos anônimos do navegador (páginas vistas, compartilhamentos, buscas).
export async function POST(req: Request) {
  let body: Record<string, unknown> = {};
  try { body = JSON.parse(await req.text()); } catch { return new Response(null, { status: 204 }); }
  const type = body.type as (typeof EVENT_TYPES)[number];
  if (!EVENT_TYPES.includes(type)) return new Response(null, { status: 204 });
  // Só aceita eventos vindos do próprio site.
  const h = await headers();
  const origin = h.get("origin");
  if (origin && h.get("host") && new URL(origin).host !== h.get("host")) return new Response(null, { status: 204 });
  await recordEvent(h, { type, path: body.path, ref: body.ref, query: body.query, source: body.source });
  return new Response(null, { status: 204 });
}
