import QRCode from "qrcode";
import { db } from "@/lib/db";
import { siteUrl } from "@/lib/storeCard";

/** QR code que abre a loja. ?format=svg|png, ?download=1 para baixar o arquivo. */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const store = await db.store.findUnique({ where: { slug }, select: { slug: true } });
  if (!store) return new Response("Not found", { status: 404 });
  const url = `${await siteUrl()}/store/${store.slug}?src=qr`; // ?src=qr: conta leituras no painel do admin
  const q = new URL(req.url).searchParams;
  const download = q.get("download") === "1";
  const opts = { margin: 2, errorCorrectionLevel: "M" as const, color: { dark: "#17130e", light: "#ffffff" } };
  const disposition = (ext: string): Record<string, string> => (download ? { "Content-Disposition": `attachment; filename="kiosk-${store.slug}-qr.${ext}"` } : {});
  if (q.get("format") === "png") {
    const png = await QRCode.toBuffer(url, { ...opts, type: "png", width: 1024 });
    return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=3600", ...disposition("png") } });
  }
  const svg = await QRCode.toString(url, { ...opts, type: "svg" });
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=3600", "X-Content-Type-Options": "nosniff", ...disposition("svg") } });
}
