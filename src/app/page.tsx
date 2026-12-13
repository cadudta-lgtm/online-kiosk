import Link from "next/link";
import { db } from "@/lib/db";
import { FEATURED } from "@/lib/categories";
import { formatPrice } from "@/lib/format";
import { AdGrid, withStore } from "@/components/AdCard";
import { topSellers } from "@/lib/ranking";
import { CATEGORIES } from "@/lib/categories";
import { Stars, VerifiedBadge } from "@/components/Stars";

export const dynamic = "force-dynamic";

const SEGMENTS = ["servicos", "eletronicos", "casa", "esportes", "feminino"];

export default async function Home({ searchParams }: { searchParams: Promise<{ seg?: string }> }) {
  const { seg } = await searchParams;
  const segment = SEGMENTS.includes(seg ?? "") ? seg : undefined;
  const [ads, featured, tops] = await Promise.all([
    db.ad.findMany({ where: { status: "ACTIVE" }, include: withStore, orderBy: { createdAt: "desc" }, take: 24 }),
    Promise.all(
      FEATURED.map(async (f) => ({
        ...f,
        ads: await db.ad.findMany({
          where: { status: "ACTIVE", category: { slug: f.slug } },
          orderBy: { createdAt: "desc" },
          take: 3,
        }),
      })),
    ),
    topSellers(segment),
  ]);

  return (
    <>
      <section className="banner">
        <div className="banner-text">
          <div className="banner-brand"><span className="logo">kiosk<span>.</span></span><span className="slogan">Where the best deals meet</span></div>
          <h1>Achados do dia</h1>
          <p className="banner-sub">Negocie direto com quem vende, pelo chat</p>
          <p className="banner-note">O Kiosk conecta compradores e vendedores. Preço, pagamento e entrega são combinados entre vocês na conversa.</p>
        </div>
        <div className="banner-art" aria-hidden="true">
          {["#f2a93b", "#dce8ea", "#164c5a", "#e9e2d3", "#7cc6a4", "#efe0da"].map((c) => <div key={c} style={{ background: c }} />)}
        </div>
        <Link href="/busca" className="btn-sell banner-cta">Saiba mais</Link>
      </section>

      <section className="featured">
        {featured.map((f) => (
          <div key={f.slug} className="feature-card" style={{ background: f.bg }}>
            <div className="feature-head">
              <span>{f.subtitle}</span>
              <Link href={`/categoria/${f.slug}`}>Ver mais →</Link>
            </div>
            <h2>{f.title}</h2>
            <div className="feature-items">
              {f.ads.length === 0 && <p className="muted">Seja o primeiro a anunciar aqui.</p>}
              {f.ads.map((ad, i) => (
                <Link key={ad.id} href={`/anuncio/${ad.id}`} style={{ height: [150, 190, 160][i] }}>
                  {ad.images[0] && <img src={ad.images[0]} alt="" />}
                  <span>{ad.title}</span>
                  <strong>{formatPrice(ad.priceCents)}</strong>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="tops">
        <div className="row-between">
          <div>
            <h2>Mais bem avaliados</h2>
            <p className="muted">Vendedores verificados com nota máxima, avaliados por clientes com negócio confirmado.</p>
          </div>
          <nav className="pills" aria-label="Segmento">
            <Link href="/" aria-current={!segment ? "true" : undefined}>Todos</Link>
            {SEGMENTS.map((s) => (
              <Link key={s} href={`/?seg=${s}`} aria-current={segment === s ? "true" : undefined}>{CATEGORIES.find((c) => c.slug === s)?.name ?? s}</Link>
            ))}
          </nav>
        </div>
        {tops.length === 0 && <p className="muted">Ainda não há vendedores com nota máxima neste segmento.</p>}
        <div className="top-grid">
          {tops.map(({ store, m }) => (
            <Link key={store.id} href={`/loja/${store.slug}`} className="top-card">
              <div className="top-head">
                <span className="top-logo" style={{ background: store.color }}>{store.logoUrl ? <img src={store.logoUrl} alt="" /> : store.name.slice(0, 2).toUpperCase()}</span>
                <span><strong>{store.name}</strong><small className="muted">{CATEGORIES.find((c) => c.slug === store.segment)?.name ?? "Loja"}</small></span>
              </div>
              <Stars avg={m.avg} count={m.reviews} />
              <div className="top-metrics">
                <span><strong>{m.deals}</strong><small>negócios confirmados</small></span>
                <span><strong>{m.reviews}</strong><small>avaliações</small></span>
                <span><strong>{m.recommend}%</strong><small>recomendam</small></span>
              </div>
              <VerifiedBadge />
            </Link>
          ))}
        </div>
      </section>

      <h2>Anúncios recentes</h2>
      <AdGrid ads={ads} />
    </>
  );
}
