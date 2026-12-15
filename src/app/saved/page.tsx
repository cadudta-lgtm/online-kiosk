import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { AdGrid, withStore } from "@/components/AdCard";
import { getI18n } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export default async function SavedPage() {
  const userId = await currentUserId();
  if (!userId) redirect("/login?next=/saved");
  const favs = await db.favorite.findMany({
    where: { userId, ad: { status: "ACTIVE" } },
    include: { ad: { include: withStore } },
    orderBy: { createdAt: "desc" },
  });
  const ads = favs.map((f) => f.ad);
  const { t } = await getI18n();
  return (
    <>
      <span className="kicker">{t("saved.kicker")}</span>
      <h1>{t("saved.title")}</h1>
      {ads.length === 0 ? (
        <p className="muted">{t("saved.empty")} <Link href="/search">{t("saved.browse")}</Link></p>
      ) : (
        <AdGrid ads={ads} saved={new Set(ads.map((a) => a.id))} back="/saved" />
      )}
    </>
  );
}
