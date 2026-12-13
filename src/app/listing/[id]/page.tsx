import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { startConversation } from "@/lib/actions";
import { sellerMetrics } from "@/lib/ranking";
import { formatPrice } from "@/lib/format";
import { Stars, VerifiedBadge } from "@/components/Stars";
import { ReviewList } from "@/components/ReviewList";

export const dynamic = "force-dynamic";

export default async function AdPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ad = await db.ad.findUnique({
    where: { id },
    include: { category: true, seller: { include: { store: true, verification: { select: { status: true } } } } },
  });
  if (!ad) notFound();
  const me = await currentUserId();
  const isOwner = me === ad.sellerId;
  const m = (await sellerMetrics([ad.sellerId])).get(ad.sellerId)!;
  const sellerName = ad.seller.store?.name ?? ad.seller.name;
  const sellerHref = ad.seller.store ? `/store/${ad.seller.store.slug}` : `/seller/${ad.sellerId}`;

  return (
    <>
      <nav className="muted crumbs"><Link href="/">Home</Link> › <Link href={`/category/${ad.category.slug}`}>{ad.category.name}</Link></nav>
      <div className="with-aside">
        <section>
          <div className="gallery">
            {ad.images.map((src, i) => <img key={src + i} src={src} alt={`Photo ${i + 1} of ${ad.images.length}`} />)}
          </div>
          <div className="box">
            <h2>Description</h2>
            <p style={{ whiteSpace: "pre-line" }}>{ad.description}</p>
            <p className="muted">
              {ad.kind === "SERVICE" ? "Service" : `Condition: ${ad.condition === "NEW" ? "New" : "Used"}`} · Listed on {ad.createdAt.toLocaleDateString("en-NZ")} · Ref #{ad.id.slice(-6)}
            </p>
          </div>
          <div className="box">
            <div className="row-between">
              <h2>Seller reviews</h2>
              {m.reviews > 0 && <Stars avg={m.avg} count={m.reviews} />}
            </div>
            <ReviewList targetId={ad.sellerId} take={5} />
          </div>
        </section>
        <aside>
          <div className="box stack">
            <h1>{ad.title}</h1>
            <strong className="price">{formatPrice(ad.priceCents)}</strong>
            <span className="muted">{ad.city}</span>
            {isOwner ? (
              <Link href="/messages" className="btn-accent">See chats about this listing</Link>
            ) : (
              <form action={startConversation.bind(null, ad.id)}>
                <button className="btn-accent wide">Chat with the seller</button>
              </form>
            )}
            <small className="muted">Kiosk doesn't handle payments. Agree on everything in the chat and, once you close the deal, create a receipt with an anti-fraud code.</small>
          </div>
          <div className="box stack">
            <strong>{sellerName}</strong>
            {ad.seller.verification?.status === "APPROVED" && <VerifiedBadge />}
            <span className="muted">{m.deals} confirmed deals · on Kiosk since {ad.seller.createdAt.getFullYear()}</span>
            <Link href={sellerHref}>Visit seller's store →</Link>
          </div>
        </aside>
      </div>
    </>
  );
}
