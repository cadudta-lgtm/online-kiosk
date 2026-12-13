import { db } from "@/lib/db";
import { AdGrid, withStore } from "@/components/AdCard";

export const dynamic = "force-dynamic";

type Search = Promise<{ q?: string; cat?: string; min?: string; max?: string; cond?: string }>;

export default async function SearchPage({ searchParams }: { searchParams: Search }) {
  const { q = "", cat, min, max, cond } = await searchParams;
  const ads = await db.ad.findMany({
    where: {
      status: "ACTIVE",
      ...(q && { OR: [{ title: { contains: q, mode: "insensitive" } }, { description: { contains: q, mode: "insensitive" } }] }),
      ...(cat && { category: { slug: cat } }),
      ...(cond === "NEW" || cond === "USED" ? { condition: cond } : {}),
      priceCents: { gte: min ? Number(min) * 100 : undefined, lte: max ? Number(max) * 100 : undefined },
    },
    include: withStore,
    orderBy: { createdAt: "desc" },
    take: 60,
  });
  return (
    <div className="with-sidebar">
      <form className="box filters">
        <input type="hidden" name="q" value={q} />
        {cat && <input type="hidden" name="cat" value={cat} />}
        <strong>Preço (R$)</strong>
        <div className="row">
          <input name="min" placeholder="Mín" defaultValue={min} aria-label="Preço mínimo" />
          <input name="max" placeholder="Máx" defaultValue={max} aria-label="Preço máximo" />
        </div>
        <strong>Condição</strong>
        <select name="cond" defaultValue={cond ?? ""} aria-label="Condição">
          <option value="">Qualquer</option>
          <option value="NEW">Novo</option>
          <option value="USED">Usado</option>
        </select>
        <button className="btn-dark">Filtrar</button>
      </form>
      <section>
        <h2>{q ? `Resultados para “${q}”` : "Todos os anúncios"} <small className="muted">({ads.length})</small></h2>
        <AdGrid ads={ads} />
      </section>
    </div>
  );
}
