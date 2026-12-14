import Link from "next/link";
import { redirect } from "next/navigation";
import {
  AlertTriangle, CheckCircle2, Clock, HandCoins, Heart, MessageCircle, Receipt, Search, ShieldCheck, ShoppingBag, Star,
} from "lucide-react";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { formatPrice } from "@/lib/format";
import { dealStatus } from "@/lib/deals";
import { answers, assistantDue, canReview, isFinal } from "@/lib/dealCheck";
import { AdGrid, withStore } from "@/components/AdCard";
import { StarMeter } from "@/components/Stars";
import { getI18n } from "@/lib/i18n/server";
import { RecentSearches } from "./RecentSearches";
import "@/components/Buyer.css";

export const dynamic = "force-dynamic";

// Painel do comprador: tudo o que a pessoa comprou ou está negociando, num lugar só.
// O Kiosk só intermedeia: aqui não há pedidos nem pagamentos, só o que foi registrado no site
// (conversas, propostas, recibos confirmados pelos dois lados e avaliações).
export default async function BuyerDashboard() {
  const me = await currentUserId();
  if (!me) redirect("/login?next=/buying");
  const { t, date } = await getI18n();

  const [user, deals, convs, unread, favCount, favs, reviews] = await Promise.all([
    db.user.findUnique({ where: { id: me }, select: { name: true } }),
    db.deal.findMany({
      where: { buyerId: me },
      orderBy: { createdAt: "desc" },
      include: {
        ad: { select: { id: true, title: true, images: true } },
        seller: { select: { name: true, store: { select: { name: true, slug: true } } } },
        reviews: { where: { authorId: me }, select: { rating: true, title: true, removedAt: true } },
      },
    }),
    db.conversation.findMany({
      where: { buyerId: me },
      orderBy: { updatedAt: "desc" },
      take: 8,
      include: {
        ad: { select: { title: true, priceCents: true, status: true } },
        seller: { select: { name: true, store: { select: { name: true } } } },
        messages: { orderBy: { createdAt: "desc" }, take: 1, select: { body: true } },
        offers: { orderBy: { createdAt: "desc" }, take: 1 },
        deals: { orderBy: { createdAt: "desc" }, take: 1, select: { createdAt: true } },
        _count: { select: { messages: { where: { readAt: null, senderId: { not: me } } } } },
      },
    }),
    db.message.count({ where: { readAt: null, senderId: { not: me }, conversation: { buyerId: me } } }),
    db.favorite.count({ where: { userId: me, ad: { status: "ACTIVE" } } }),
    db.favorite.findMany({ where: { userId: me, ad: { status: "ACTIVE" } }, orderBy: { createdAt: "desc" }, take: 4, include: { ad: { include: withStore } } }),
    db.review.findMany({
      where: { authorId: me, forSeller: true },
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { ad: { select: { title: true } }, deal: { select: { code: true } } },
    }),
  ]);

  const confirmed = deals.filter((d) => dealStatus(d) === "CONFIRMED" || dealStatus(d) === "ADMIN_CONFIRMED");
  // Kiosk Assistant: recibos em aberto em que eu ainda não disse "Sim"/"Não".
  const toConfirm = deals.filter((d) => !isFinal(dealStatus(d)) && dealStatus(d) !== "BUYER_VERIFIED" && (answers(d).buyer ?? "NOT_YET") === "NOT_YET");
  const waitingSeller = deals.filter((d) => dealStatus(d) === "PENDING" && answers(d).buyer === "YES");
  const toReview = deals.filter((d) => canReview(d, me) && d.reviews.length === 0);
  // Proposta aceita há alguns dias e ainda sem recibo: o assistente pergunta se aconteceu.
  const toCheck = convs.filter((c) => {
    const o = c.offers[0];
    return o?.status === "ACCEPTED" && assistantDue(o.respondedAt ?? o.createdAt) && !(c.deals[0] && c.deals[0].createdAt > (o.respondedAt ?? o.createdAt));
  });
  const offersToAnswer = convs.filter((c) => c.offers[0]?.status === "PENDING" && c.offers[0].fromId !== me);
  const spent = confirmed.reduce((s, d) => s + d.amountCents, 0);
  const sellerName = (s: { name: string; store: { name: string } | null }) => s.store?.name ?? s.name.split(" ")[0];
  const savedAds = favs.map((f) => f.ad);

  const stats = [
    { icon: ShoppingBag, label: t("buyer.stat.purchases"), value: `${confirmed.length}`, sub: confirmed.length ? formatPrice(spent) : undefined, href: "#purchases" },
    { icon: MessageCircle, label: t("buyer.stat.unread"), value: `${unread}`, href: "#chats", hot: unread > 0 },
    { icon: HandCoins, label: t("buyer.stat.offers"), value: `${offersToAnswer.length}`, href: "#chats", hot: offersToAnswer.length > 0 },
    { icon: Receipt, label: t("buyer.stat.toConfirm"), value: `${toConfirm.length + toCheck.length}`, href: "#todo", hot: toConfirm.length + toCheck.length > 0 },
    { icon: Star, label: t("buyer.stat.toReview"), value: `${toReview.length}`, href: "#reviews", hot: toReview.length > 0 },
    { icon: Heart, label: t("buyer.stat.saved"), value: `${favCount}`, href: "#saved" },
  ];

  const todo = [
    ...toCheck.map((c) => ({ key: `k${c.id}`, icon: Receipt, text: t("dc.todo", { item: c.ad.title }), href: `/messages/${c.id}#deal-check`, cta: t("dc.todoCta") })),
    ...toConfirm.map((d) => ({ key: `c${d.id}`, icon: Receipt, text: t("dc.todo", { item: d.ad.title }), href: `/receipt/${d.code}#deal-check`, cta: t("dc.todoCta") })),
    ...offersToAnswer.map((c) => ({ key: `o${c.id}`, icon: HandCoins, text: t("buyer.todo.offer", { seller: sellerName(c.seller), amount: formatPrice(c.offers[0].amountCents) }), href: `/messages/${c.id}`, cta: t("buyer.todo.offerCta") })),
    ...toReview.map((d) => ({ key: `r${d.id}`, icon: Star, text: t("buyer.todo.review", { seller: sellerName(d.seller), item: d.ad.title }), href: `/receipt/${d.code}`, cta: t("buyer.todo.reviewCta") })),
  ];

  return (
    <div className="dash buyer-dash">
      <header className="dash-head">
        <div>
          <span className="kicker">{t("buyer.kicker")}</span>
          <h1>{user?.name ? t("buyer.hiName", { name: user.name.split(" ")[0] }) : t("buyer.hi")}</h1>
          <p className="muted">{t("buyer.sub")}</p>
        </div>
        <div className="dash-head-actions">
          <Link href="/search" className="btn-line">{t("buyer.browse")}</Link>
          <Link href="/messages" className="btn-accent">{t("buyer.allChats")}</Link>
        </div>
      </header>

      <div className="buyer-onsite">
        <ShieldCheck size={22} aria-hidden="true" />
        <div>
          <b>{t("buyer.onsite.title")}</b>
          <span>{t("buyer.onsite.text")}</span>
        </div>
      </div>

      <section className="dash-stats">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className={`box dash-stat${s.hot ? " hot" : ""}`}>
            <s.icon size={20} aria-hidden="true" />
            <strong>{s.value}</strong>
            <span>{s.label}</span>
            {s.sub && <small className="muted">{s.sub}</small>}
          </Link>
        ))}
      </section>

      <section id="todo" className="dash-section">
        <h2><Clock size={20} aria-hidden="true" /> {t("buyer.todo.title")}</h2>
        {todo.length === 0 ? <p className="muted">{t("buyer.todo.none")}</p> : (
          <ul className="buyer-todo">
            {todo.map((x) => (
              <li key={x.key} className="box">
                <x.icon size={18} aria-hidden="true" />
                <span>{x.text}</span>
                <Link href={x.href} className="btn-accent">{x.cta}</Link>
              </li>
            ))}
          </ul>
        )}
        {waitingSeller.length > 0 && <p className="muted">{t("buyer.waitingSeller", { n: waitingSeller.length })}</p>}
      </section>

      <section id="purchases" className="dash-section">
        <h2><ShoppingBag size={20} aria-hidden="true" /> {t("buyer.history.title")}</h2>
        <p className="muted">{t("buyer.history.sub")}</p>
        {deals.length === 0 ? <p className="muted">{t("buyer.history.empty")}</p> : (
          <div className="table-wrap">
            <table className="buyer-table">
              <thead>
                <tr>
                  <th>{t("buyer.history.item")}</th><th>{t("buyer.history.seller")}</th><th>{t("buyer.history.amount")}</th>
                  <th>{t("buyer.history.date")}</th><th>{t("buyer.history.receipt")}</th><th>{t("buyer.history.review")}</th>
                </tr>
              </thead>
              <tbody>
                {deals.map((d) => {
                  const st = dealStatus(d);
                  const ok = st === "CONFIRMED" || st === "ADMIN_CONFIRMED";
                  const r = d.reviews[0];
                  return (
                    <tr key={d.id}>
                      <td>
                        <Link href={`/listing/${d.ad.id}`} className="buyer-item">
                          {d.ad.images[0] && <img src={d.ad.images[0]} alt="" width={48} height={48} loading="lazy" />}
                          <span>{d.ad.title}</span>
                        </Link>
                      </td>
                      <td>{d.seller.store ? <Link href={`/store/${d.seller.store.slug}`}>{d.seller.store.name}</Link> : d.seller.name.split(" ")[0]}</td>
                      <td>{formatPrice(d.amountCents)}</td>
                      <td>{date(d.createdAt)}</td>
                      <td>
                        <Link href={`/receipt/${d.code}`} className="code">{d.code}</Link>
                        <small className={ok ? "ok-text" : "muted"}>
                          {ok ? <><CheckCircle2 size={13} aria-hidden="true" /> {t(`dc.badge.${st}`)}</>
                            : st !== "PENDING" ? t(`dc.badge.${st}`)
                            : answers(d).buyer !== "YES" ? t("buyer.history.needYou") : t("buyer.history.needSeller")}
                        </small>
                      </td>
                      <td>
                        {r && !r.removedAt ? <StarMeter value={r.rating} size={14} label={false} />
                          : canReview(d, me) ? <Link href={`/receipt/${d.code}`}>{t("buyer.history.write")}</Link>
                          : <span className="muted">—</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="dash-grid">
        <section id="chats" className="box dash-card">
          <h2><MessageCircle size={18} aria-hidden="true" /> {t("buyer.chats.title")}</h2>
          {convs.length === 0 ? <p className="muted">{t("buyer.chats.empty")}</p> : (
            <ul className="dash-list buyer-chats">
              {convs.map((c) => {
                const o = c.offers[0];
                return (
                  <li key={c.id}>
                    <Link href={`/messages/${c.id}`}>
                      <b>{c.ad.title}</b>
                      {c._count.messages > 0 && <span className="count count-inline">{t("msg.new", { n: c._count.messages })}</span>}
                    </Link>
                    <span className="muted">
                      {sellerName(c.seller)}
                      {o && <> · {t("buyer.chats.offer", { amount: formatPrice(o.amountCents), status: t(`offer.st.${o.status.toLowerCase()}` as "offer.st.pending") })}</>}
                      {c.ad.status === "SOLD" && <> · {t("buyer.chats.sold")}</>}
                    </span>
                    {c.messages[0] && <small className="muted buyer-last">{c.messages[0].body}</small>}
                  </li>
                );
              })}
            </ul>
          )}
          <Link href="/messages">{t("buyer.allChats")} →</Link>
        </section>

        <section id="reviews" className="box dash-card">
          <h2><Star size={18} aria-hidden="true" /> {t("buyer.reviews.title")}</h2>
          {toReview.length > 0 && <p><b>{t("buyer.reviews.pending", { n: toReview.length })}</b></p>}
          {reviews.length === 0 ? <p className="muted">{t("buyer.reviews.empty")}</p> : (
            <ul className="dash-list">
              {reviews.map((r) => (
                <li key={r.id}>
                  <StarMeter value={r.rating} size={14} label={false} />
                  <span>
                    <Link href={`/receipt/${r.deal.code}`}>{r.title || r.ad.title}</Link>
                    <small className="muted"> · {r.ad.title}{r.removedAt ? ` · ${t("buyer.reviews.removed")}` : ""}</small>
                  </span>
                </li>
              ))}
            </ul>
          )}
          <small className="muted">{t("buyer.reviews.rule")}</small>
        </section>

        <section className="box dash-card">
          <h2><Search size={18} aria-hidden="true" /> {t("buyer.searches.title")}</h2>
          <RecentSearches />
        </section>

        <section className="box dash-card buyer-safety">
          <h2><ShieldCheck size={18} aria-hidden="true" /> {t("buyer.safety.title")}</h2>
          <ul>
            <li>{t("buyer.safety.1")}</li>
            <li>{t("buyer.safety.2")}</li>
            <li>{t("safe.buyer1")}</li>
            <li>{t("safe.buyer2")}</li>
            <li>{t("safe.buyer3")}</li>
            <li>{t("buyer.safety.3")}</li>
          </ul>
          <p className="buyer-warn"><AlertTriangle size={16} aria-hidden="true" /> {t("buyer.safety.warn")}</p>
          <p className="buyer-links"><Link href="/safety">{t("safe.more")}</Link><Link href="/report">{t("buyer.safety.report")}</Link></p>
        </section>
      </div>

      <section id="saved" className="dash-section">
        <h2><Heart size={20} aria-hidden="true" /> {t("buyer.saved.title")}</h2>
        {savedAds.length === 0 ? <p className="muted">{t("saved.empty")}</p> : (
          <>
            <AdGrid ads={savedAds} saved={new Set(savedAds.map((a) => a.id))} back="/buying" />
            {favCount > savedAds.length && <Link href="/saved">{t("buyer.saved.all", { n: favCount })}</Link>}
          </>
        )}
      </section>
    </div>
  );
}
