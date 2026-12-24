import { db } from "./db";
import { currentUserId } from "./auth";

/** Ids dos anúncios que a pessoa logada salvou (vazio se não estiver logada). */
export async function savedIds() {
  const userId = await currentUserId();
  if (!userId) return new Set<string>();
  const favs = await db.favorite.findMany({ where: { userId }, select: { adId: true } });
  return new Set(favs.map((f) => f.adId));
}
