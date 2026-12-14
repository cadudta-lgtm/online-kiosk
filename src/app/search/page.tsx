import { db } from "@/lib/db";
import { AdGrid, withStore } from "@/components/AdCard";
import { sortPromoted } from "@/lib/promo";
import { savedIds } from "@/lib/saved";

export const dynamic = "force-dynamic";

type Search = Promise<{ q?: string; cat?: string; min?: string; max?: string; cond?: string }>;

export default async function SearchPage({ searchParams }: { searchParams: Search }) {
  const { q = "", cat, min, max, cond } = await searchParams;
  const found = await db.ad.findMany({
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
  const ads = sortPromoted(found);
  const saved = await savedIds();
  return (
    <div className="with-sidebar">
      <form className="box filters">
        <input type="hidden" name="q" value={q} />
        {cat && <input type="hidden" name="cat" value={cat} />}
        <strong>Price (NZ$)</strong>
        <div className="row">
          <input name="min" placeholder="Min" defaultValue={min} aria-label="Minimum price" />
          <input name="max" placeholder="Max" defaultValue={max} aria-label="Maximum price" />
        </div>
        <strong>Condition</strong>
        <select name="cond" defaultValue={cond ?? ""} aria-label="Condition">
          <option value="">Any</option>
          <option value="NEW">New</option>
          <option value="USED">Used</option>
        </select>
        <button className="btn-dark">Filter</button>
      </form>
      <section>
        <h2>{q ? `Results for “${q}”` : "All listings"} <small className="muted">({ads.length})</small></h2>
        <AdGrid ads={ads} saved={saved} back="/search" />
      </section>
    </div>
  );
}
