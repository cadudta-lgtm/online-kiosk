import { db } from "@/lib/db";
import { AdGrid, withStore } from "@/components/AdCard";
import { sortPromoted } from "@/lib/promo";
import { savedIds } from "@/lib/saved";
import { getI18n } from "@/lib/i18n/server";
import { RememberSearch } from "@/components/RememberSearch";
import { blend, type PreviewAd } from "@/lib/previewAds";

export type SearchParams = { q?: string; cat?: string; min?: string; max?: string; cond?: string };

/** Busca. `mine` só vem da prévia do cliente: os anúncios dele, ainda não publicados, com os mesmos filtros. */
export async function SearchView({ sp, mine }: { sp: SearchParams; mine?: PreviewAd[] }) {
  const { q = "", cat, min, max, cond } = sp;
  const { t } = await getI18n();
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
  const own = (mine ?? []).filter((a) =>
    (!q || `${a.title}\n${a.description}`.toLowerCase().includes(q.toLowerCase())) && (!cat || a.category === cat) && cond !== "USED" &&
    (!min || a.priceCents >= Number(min) * 100) && (!max || a.priceCents <= Number(max) * 100));
  const ads = blend(sortPromoted(found), own);
  const saved = await savedIds();
  return (
    <div className="with-sidebar">
      <form className="box filters">
        <input type="hidden" name="q" value={q} />
        {cat && <input type="hidden" name="cat" value={cat} />}
        <strong>{t("search.price")}</strong>
        <div className="row">
          <input name="min" placeholder={t("search.min")} defaultValue={min} aria-label={t("search.minLabel")} />
          <input name="max" placeholder={t("search.max")} defaultValue={max} aria-label={t("search.maxLabel")} />
        </div>
        <strong>{t("search.condition")}</strong>
        <select name="cond" defaultValue={cond ?? ""} aria-label={t("search.condition")}>
          <option value="">{t("search.any")}</option>
          <option value="NEW">{t("search.new")}</option>
          <option value="USED">{t("search.used")}</option>
        </select>
        <button className="btn-dark">{t("search.filter")}</button>
      </form>
      <section>
        {q && !mine && <RememberSearch q={q} />}
        <h2>{q ? t("search.resultsFor", { q }) : t("search.all")} <small className="muted">({ads.length})</small></h2>
        <AdGrid ads={ads} saved={saved} back="/search" />
      </section>
    </div>
  );
}
