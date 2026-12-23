import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { AdGrid, withStore } from "@/components/AdCard";
import { sortPromoted } from "@/lib/promo";
import { savedIds } from "@/lib/saved";
import { getI18n } from "@/lib/i18n/server";
import { catLabel } from "@/lib/i18n/translate";
import { blend, type PreviewAd } from "@/lib/previewAds";

/** Página de categoria. `mine` só vem da prévia do cliente: os anúncios dele, ainda não publicados. */
export async function CategoryView({ slug, mine = [] }: { slug: string; mine?: PreviewAd[] }) {
  const category = await db.category.findUnique({ where: { slug } });
  if (!category) notFound();
  const [found, saved] = await Promise.all([db.ad.findMany({ where: { categoryId: category.id, status: "ACTIVE" }, include: withStore, orderBy: { createdAt: "desc" }, take: 60 }), savedIds()]);
  const ads = blend(sortPromoted(found), mine.filter((a) => a.category === slug));
  const { t } = await getI18n();
  return (
    <>
      <h1>{catLabel(t, category.slug, category.name)}</h1>
      <AdGrid ads={ads} saved={saved} back={`/category/${slug}`} />
    </>
  );
}
