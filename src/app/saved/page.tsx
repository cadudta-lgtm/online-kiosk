import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { AdGrid, withStore } from "@/components/AdCard";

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
  return (
    <>
      <span className="kicker">Your list</span>
      <h1>Saved listings</h1>
      {ads.length === 0 ? (
        <p className="muted">Nothing saved yet. Tap the ♥ on any listing to keep it here. <Link href="/search">Start browsing →</Link></p>
      ) : (
        <AdGrid ads={ads} saved={new Set(ads.map((a) => a.id))} back="/saved" />
      )}
    </>
  );
}
