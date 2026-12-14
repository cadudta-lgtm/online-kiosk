import { carSvg, type Body } from "@/lib/carArt";

const BODIES = ["hatch", "sedan", "suv", "ute", "van", "wagon", "coupe"];

/** /vehicle-art/suv-1f6feb-2.svg → ilustração SVG (cacheada por 1 ano). */
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const m = /^([a-z]+)-([0-9a-f]{6})-(\d|x)(f?)(z?)\.svg$/i.exec(name);
  if (!m || !BODIES.includes(m[1])) return new Response("Not found", { status: 404 });
  const svg = carSvg(m[1] as Body, m[2], m[3] === "x" ? -1 : Number(m[3]), { flip: !!m[4], zoom: !!m[5] });
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=31536000, immutable" } });
}
