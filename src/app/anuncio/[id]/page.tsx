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
  const sellerHref = ad.seller.store ? `/loja/${ad.seller.store.slug}` : `/vendedor/${ad.sellerId}`;

  return (
    <>
      <nav className="muted crumbs"><Link href="/">Início</Link> › <Link href={`/categoria/${ad.category.slug}`}>{ad.category.name}</Link></nav>
      <div className="with-aside">
        <section>
          <div className="gallery">
            {ad.images.map((src, i) => <img key={src + i} src={src} alt={`Foto ${i + 1} de ${ad.images.length}`} />)}
          </div>
          <div className="box">
            <h2>Descrição</h2>
            <p style={{ whiteSpace: "pre-line" }}>{ad.description}</p>
            <p className="muted">
              {ad.kind === "SERVICE" ? "Serviço" : `Condição: ${ad.condition === "NEW" ? "Novo" : "Usado"}`} · Publicado em {ad.createdAt.toLocaleDateString("pt-BR")} · Código #{ad.id.slice(-6)}
            </p>
          </div>
          <div className="box">
            <div className="row-between">
              <h2>Avaliações do vendedor</h2>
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
              <Link href="/mensagens" className="btn-accent">Ver conversas deste anúncio</Link>
            ) : (
              <form action={startConversation.bind(null, ad.id)}>
                <button className="btn-accent wide">Conversar com o vendedor</button>
              </form>
            )}
            <small className="muted">O Kiosk não intermedeia pagamentos. Combine tudo pelo chat e, ao fechar, gere o recibo com código antifraude.</small>
          </div>
          <div className="box stack">
            <strong>{sellerName}</strong>
            {ad.seller.verification?.status === "APPROVED" && <VerifiedBadge />}
            <span className="muted">{m.deals} negócios confirmados · na plataforma desde {ad.seller.createdAt.getFullYear()}</span>
            <Link href={sellerHref}>Ver loja do vendedor →</Link>
          </div>
        </aside>
      </div>
    </>
  );
}
