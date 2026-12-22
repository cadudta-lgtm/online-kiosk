import { ImageResponse } from "next/og";
import { db } from "@/lib/db";
import { STORE_SEGMENTS } from "@/lib/categories";

/**
 * Imagem do "cartão botão" (1200x630): aparece na prévia de links no WhatsApp/Facebook
 * e serve para assinatura de e-mail e stories. Quem toca no link vai para a loja.
 */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const store = await db.store.findUnique({ where: { slug }, include: { user: { select: { city: true, verification: { select: { status: true } } } } } });
  if (!store) return new Response("Not found", { status: 404 });

  // Logo aprovado, embutido direto (PNG/JPEG; outros formatos ficam com as iniciais).
  let logo: string | null = null;
  const id = store.logoUrl?.match(/^\/logo\/([\w-]+)$/)?.[1];
  if (id) {
    const a = await db.brandAsset.findUnique({ where: { id }, select: { mime: true, data: true, status: true } });
    if (a && a.status === "APPROVED" && (a.mime === "image/png" || a.mime === "image/jpeg")) logo = `data:${a.mime};base64,${Buffer.from(a.data).toString("base64")}`;
  }
  const fg = store.darkText ? "#1c1b1a" : "#ffffff";
  const subtitle = [STORE_SEGMENTS.find((c) => c.slug === store.segment)?.name ?? "Local store", store.user.city].filter(Boolean).join(" · ");
  const verified = store.user.verification?.status === "APPROVED";
  const download = new URL(req.url).searchParams.get("download") === "1";

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: store.color, color: fg, fontFamily: "sans-serif", position: "relative" }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 26, display: "flex" }}>
          {Array.from({ length: 22 }).map((_, i) => <div key={i} style={{ width: 56, height: 26, background: i % 2 ? "transparent" : fg, opacity: 0.85, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }} />)}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 56, padding: "90px 80px 70px", width: "100%" }}>
          <div style={{ width: 300, height: 300, borderRadius: 64, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", color: store.color, fontSize: 120, fontWeight: 800, flexShrink: 0 }}>
            {logo ? <img src={logo} width={300} height={300} style={{ objectFit: "contain" }} /> : store.name.slice(0, 2).toUpperCase()}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 18, flex: 1 }}>
            <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: 3, textTransform: "uppercase", opacity: 0.85 }}>{`${verified ? "Verified · " : ""}${subtitle}`}</div>
            <div style={{ fontSize: store.name.length > 22 ? 64 : 84, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2 }}>{store.name}</div>
            {store.cardTagline && <div style={{ fontSize: 32, opacity: 0.9 }}>{store.cardTagline}</div>}
            <div style={{ display: "flex", marginTop: 18 }}>
              <div style={{ background: fg, color: store.color, fontSize: 34, fontWeight: 800, padding: "18px 34px", borderRadius: 999 }}>Visit my store on Kiosk →</div>
            </div>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=600", ...(download ? { "Content-Disposition": `attachment; filename="kiosk-${store.slug}-card.png"` } : {}) } },
  );
}
