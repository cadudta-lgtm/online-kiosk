import { db } from "@/lib/db";
import { siteUrl } from "@/lib/storeCard";
import { STORE_SEGMENTS } from "@/lib/categories";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/**
 * "Cartão botão" para colar em outros sites (iframe 360x132). Página mínima, sem o cabeçalho do Kiosk.
 * Tocar no cartão abre a loja numa nova aba.
 */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const store = await db.store.findUnique({ where: { slug }, include: { user: { select: { city: true, verification: { select: { status: true } } } } } });
  if (!store) return new Response("Not found", { status: 404 });
  const base = await siteUrl();
  const fg = store.darkText ? "#1c1b1a" : "#ffffff";
  const color = /^#[0-9a-fA-F]{6}$/.test(store.color) ? store.color : "#17130e";
  const subtitle = [STORE_SEGMENTS.find((c) => c.slug === store.segment)?.name ?? "Local store", store.user.city].filter(Boolean).join(" · ");
  const verified = store.user.verification?.status === "APPROVED" ? "✓ Verified · " : "";
  const logo = store.logoUrl ? `<img src="${esc(base + store.logoUrl)}" alt="">` : esc(store.name.slice(0, 2).toUpperCase());
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(store.name)} on Kiosk</title>
<style>
*{box-sizing:border-box}html,body{margin:0;background:transparent;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{display:flex;align-items:center;gap:14px;height:124px;margin:4px;padding:14px 16px;border-radius:18px;background:${color};color:${fg};text-decoration:none;box-shadow:0 8px 20px -10px rgba(0,0,0,.45);position:relative;overflow:hidden;transition:transform .15s}
a:hover{transform:translateY(-2px)}
a:before{content:"";position:absolute;inset:0 0 auto 0;height:8px;background:repeating-linear-gradient(90deg,${fg} 0 16px,transparent 16px 32px);opacity:.85}
.l{width:84px;height:84px;border-radius:20px;background:#fff;color:${color};display:flex;align-items:center;justify-content:center;font-weight:800;font-size:28px;overflow:hidden;flex:none}
.l img{width:100%;height:100%;object-fit:contain}
.t{display:flex;flex-direction:column;gap:3px;min-width:0}
small{font-size:10.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
b{font-size:19px;line-height:1.1;letter-spacing:-.02em;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
span.c{margin-top:4px;align-self:flex-start;background:${fg};color:${color};font-size:12px;font-weight:800;padding:5px 10px;border-radius:99px}
</style></head><body>
<a href="${esc(`${base}/store/${store.slug}?src=card`)}" target="_blank" rel="noopener"><span class="l">${logo}</span><span class="t"><small>${esc(verified + subtitle)}</small><b>${esc(store.name)}</b><span class="c">Visit my store on Kiosk →</span></span></a>
</body></html>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=300" } });
}
