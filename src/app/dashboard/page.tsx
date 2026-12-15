import Link from "next/link";
import { redirect } from "next/navigation";
import {
  BadgeCheck, Eye, Gift, Heart, IdCard, MessageCircle, Palette, QrCode, Receipt, Rocket, Star, Store, Tag, Ticket, Zap,
} from "lucide-react";
import { db } from "@/lib/db";
import { auth, currentUserId } from "@/lib/auth";
import { pendingDraftsFor } from "@/lib/storeDrafts";
import { sellerMetrics } from "@/lib/ranking";
import { formatPrice } from "@/lib/format";
import { answers, assistantDue, dealState, isFinal } from "@/lib/dealCheck";
import { AMBASSADOR_INVITES, activeDeal, isBoosted, MAX_ACTIVE_BOOSTS } from "@/lib/promo";
import { AddListingCta } from "@/components/AddListingCta";
import { MyListingsTable } from "@/components/MyListingsTable";
import { sellerTips } from "@/lib/sellerTips";
import { Lightbulb } from "lucide-react";

export const dynamic = "force-dynamic";

const DEAL_LABEL = {
  PENDING: "waiting for answers",
  CONFIRMED: "confirmed by both",
  ADMIN_CONFIRMED: "confirmed by Kiosk",
  BUYER_VERIFIED: "buyer-confirmed (not in rankings)",
  DISPUTED: "answers differ: Kiosk team reviewing",
  VOID: "didn't happen",
} as const;

export default async function SellerDashboard({ searchParams }: { searchParams: Promise<{ deleted?: string; err?: string }> }) {
  const userId = await currentUserId();
  if (!userId) redirect("/login?next=/dashboard");
  const { deleted, err } = await searchParams;

  const [user, ads, unread, deals, invited, metrics, openChecks, acceptedConvs] = await Promise.all([
    db.user.findUnique({ where: { id: userId }, include: { store: true, verification: { select: { status: true } } } }),
    db.ad.findMany({
      where: { sellerId: userId },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      include: { _count: { select: { conversations: true, favorites: true } } },
    }),
    db.message.count({ where: { readAt: null, senderId: { not: userId }, conversation: { OR: [{ buyerId: userId }, { sellerId: userId }] } } }),
    db.deal.findMany({ where: { sellerId: userId }, orderBy: { createdAt: "desc" }, take: 5, include: { ad: { select: { title: true } } } }),
    db.user.count({ where: { referredById: userId } }),
    sellerMetrics([userId]),
    // Kiosk Assistant: recibos em aberto e propostas aceitas que ainda esperam a minha resposta.
    db.deal.findMany({ where: { sellerId: userId, resolution: null, sellerConfirmedAt: null }, orderBy: { createdAt: "desc" }, take: 20, include: { ad: { select: { title: true } } } }),
    db.conversation.findMany({
      where: { sellerId: userId, offers: { some: { status: "ACCEPTED" } } },
      orderBy: { updatedAt: "desc" },
      take: 20,
      include: { ad: { select: { title: true } }, offers: { where: { status: "ACCEPTED" }, orderBy: { respondedAt: "desc" }, take: 1 }, deals: { orderBy: { createdAt: "desc" }, take: 1, select: { createdAt: true } } },
    }),
  ]);
  if (!user) redirect("/login?next=/dashboard");

  const m = metrics.get(userId)!;
  const assistantAsks = [
    ...openChecks.filter((d) => !isFinal(dealState(d)) && (answers(d).seller ?? "NOT_YET") === "NOT_YET")
      .map((d) => ({ key: d.id, item: d.ad.title, href: `/receipt/${d.code}#deal-check` })),
    ...acceptedConvs.filter((c) => {
      const o = c.offers[0];
      const at = o?.respondedAt ?? o?.createdAt;
      return o && assistantDue(at) && !(c.deals[0] && c.deals[0].createdAt > at!);
    }).map((c) => ({ key: c.id, item: c.ad.title, href: `/messages/${c.id}#deal-check` })),
  ];
  const tips = await sellerTips(userId, ads, user.store);
  const live = ads.filter((a) => a.status === "ACTIVE");
  const views = ads.reduce((s, a) => s + a.views, 0);
  const saves = ads.reduce((s, a) => s + a._count.favorites, 0);
  const boosts = live.filter((a) => isBoosted(a)).length;
  const flash = live.filter((a) => activeDeal(a)).length;
  const store = user.store;
  const status = user.verification?.status;
  // Loja pronta esperando por este e-mail (o link está no e-mail do convite; aqui só lembramos).
  const session = await auth();
  const readyStores = store ? [] : await pendingDraftsFor(session?.user?.email, session?.user?.emailConfirmed);

  const stats = [
    { icon: Tag, label: "Live listings", value: `${live.length}`, href: "#listings" },
    { icon: Eye, label: "Views", value: `${views}`, href: "#listings" },
    { icon: MessageCircle, label: "Unread messages", value: `${unread}`, href: "/messages", hot: unread > 0 },
    { icon: Heart, label: "Saved by buyers", value: `${saves}`, href: "#listings" },
    { icon: Star, label: "Rating", value: m.reviews ? `${m.avg.toFixed(1)} ★` : "—", sub: m.reviews ? `${m.reviews} review${m.reviews === 1 ? "" : "s"}` : "No reviews yet", href: store ? `/store/${store.slug}` : `/seller/${userId}` },
    { icon: Receipt, label: "Confirmed deals", value: `${m.deals}`, href: "#receipts" },
  ];

  return (
    <div className="dash">
      <header className="dash-head">
        <div>
          <span className="kicker">Seller dashboard</span>
          <h1>Hi{user.name ? `, ${user.name.split(" ")[0]}` : ""}! Here&apos;s your shop at a glance.</h1>
        </div>
        <div className="dash-head-actions">
          {store ? <Link href={`/store/${store.slug}`} className="btn-line">View my store</Link> : status === "APPROVED" && <Link href={`/seller/${userId}`} className="btn-line">View my profile</Link>}
          {status === "APPROVED" && <Link href="/sell" className="btn-sell">+ Add a listing</Link>}
        </div>
      </header>

      {readyStores.map((r) => (
        <div key={r.id} className="dash-verify st-approved">
          <Store size={20} aria-hidden="true" />
          <span><b>Your {r.name} store is ready.</b> Open the private link in the email we sent you to review and publish it.</span>
        </div>
      ))}

      <div className={`dash-verify st-${(status ?? "none").toLowerCase()}`}>
        <BadgeCheck size={20} aria-hidden="true" />
        {status === "APPROVED" ? <span><b>Verified seller.</b> Your listings show the verified badge.</span>
          : status === "PENDING" ? <span><b>Identity check under review.</b> You can list as soon as it&apos;s approved.</span>
          : status === "REJECTED" ? <span><b>Identity check not approved.</b> <Link href="/seller/verify">Send it again →</Link></span>
          : <span><b>Not verified yet.</b> <Link href="/seller/verify">Verify your identity to start selling →</Link></span>}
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

      {tips.length > 0 && (
        <section className="dash-section">
          <h2><Lightbulb size={20} aria-hidden="true" /> Tips to sell more</h2>
          <div className="dash-tips">
            {tips.map((t) => (
              <div key={t.id} className="box dash-tip">
                <strong>{t.title}</strong>
                <span className="muted">{t.text}</span>
                {t.href && <Link href={t.href}>{t.cta ?? "Go"} →</Link>}
              </div>
            ))}
          </div>
          <Link href="/seller-tips">All seller tips: photos, titles, prices and safety →</Link>
        </section>
      )}

      <section id="listings" className="dash-section">
        <h2>My listings</h2>
        <p className="muted">Listings marked <b>Live</b> are published: anyone can find them in search, in their category and on your store page.</p>
        {deleted && <p className="notice ok">Listing deleted.</p>}
        {err === "has-receipts" && <p className="notice">This listing has deal receipts, so it can&apos;t be deleted (they keep your reviews valid). Mark it as sold instead.</p>}
        {status !== "APPROVED" && <AddListingCta status={status} />}
        {ads.length === 0 ? <p className="muted">You have no listings yet.</p> : <MyListingsTable ads={ads} />}
      </section>

      <div className="dash-grid">
        <section className="box dash-card">
          <h2><Rocket size={18} aria-hidden="true" /> Sales tools</h2>
          <ul className="dash-list">
            <li><Zap size={16} aria-hidden="true" /> <span><b>Boost</b>: {boosts} of {MAX_ACTIVE_BOOSTS} in use. Open a listing and press &quot;Boost&quot; to show it first.</span></li>
            <li><Ticket size={16} aria-hidden="true" /> <span><b>Flash deals</b>: {flash} running. Start one from any listing page.</span></li>
            <li><Tag size={16} aria-hidden="true" /> <span><b>Store coupon</b>: {store?.couponCode ? <>{store.couponCode} ({store.couponText})</> : "none"}. <Link href="/store/settings">{store?.couponCode ? "Change" : "Create one"} →</Link></span></li>
          </ul>
        </section>

        <section className="box dash-card">
          <h2><Store size={18} aria-hidden="true" /> My store &amp; brand</h2>
          {store ? (
            <ul className="dash-links">
              <li><Link href="/store/settings"><Palette size={16} aria-hidden="true" /> Customise store page</Link></li>
              <li><Link href="/store/branding"><Store size={16} aria-hidden="true" /> Logo &amp; business card</Link></li>
              <li><Link href={`/store/${store.slug}/card`}><IdCard size={16} aria-hidden="true" /> Share my business card</Link></li>
              <li><a href={`/store/${store.slug}/qr`} target="_blank" rel="noopener noreferrer"><QrCode size={16} aria-hidden="true" /> My store QR code</a></li>
            </ul>
          ) : (
            <>
              <p className="muted">You sell as a <b>private seller</b>: you manage everything here and your listings show on your <Link href={`/seller/${userId}`}>seller profile</Link>, like a marketplace.</p>
              <p className="muted">Running a shop, a trade or offering services? A business store page adds your logo, business card, QR code and services.</p>
              {status === "APPROVED" && <Link href="/store/open" className="btn-line">Open a business store</Link>}
            </>
          )}
        </section>

        <section id="receipts" className="box dash-card">
          <h2><Receipt size={18} aria-hidden="true" /> Recent receipts</h2>
          {assistantAsks.length > 0 && (
            <ul className="dash-list">
              {assistantAsks.map((a) => (
                <li key={a.key}><b>🤖 Kiosk Assistant:</b> <span>did your deal for &ldquo;{a.item}&rdquo; happen? <Link href={a.href}>Answer</Link></span></li>
              ))}
            </ul>
          )}
          {deals.length === 0 ? (
            <p className="muted">No receipts yet. When you close a deal in the chat, create a receipt there.</p>
          ) : (
            <ul className="dash-list">
              {deals.map((d) => (
                <li key={d.id}>
                  <Link href={`/receipt/${d.code}`}>{d.code}</Link>
                  <span className="muted">{d.ad.title} · {formatPrice(d.amountCents)} · {DEAL_LABEL[dealState(d)]}</span>
                </li>
              ))}
            </ul>
          )}
          <Link href="/messages">All conversations →</Link>
        </section>

        <section className="box dash-card">
          <h2><Gift size={18} aria-hidden="true" /> Invite friends</h2>
          <p><b>{invited}</b> joined with your link. {invited >= AMBASSADOR_INVITES ? "🏅 You're a Kiosk Ambassador!" : `${AMBASSADOR_INVITES - invited} more to earn the Kiosk Ambassador badge.`}</p>
          <Link href="/invite">Get my invite link →</Link>
        </section>
      </div>
    </div>
  );
}
