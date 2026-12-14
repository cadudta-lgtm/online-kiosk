import { Prisma } from "@prisma/client";
import { db } from "./db";
import { nzDay } from "./analytics";
import { CATEGORIES } from "./categories";

// Métricas do painel do admin (/admin). Tudo agregado: nenhum e-mail, telefone ou documento sai daqui.

const TZ = "Pacific/Auckland";
const DAY = 86_400_000;

export type RangeKey = "today" | "7d" | "30d" | "90d" | "custom";
export type Period = { key: RangeKey; fromDay: string; toDay: string; from: Date; to: Date; prevFrom: Date; prevTo: Date; days: string[]; label: string };

const isDay = (s?: string) => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s));
const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);

/** Meia-noite (horário da NZ) do dia informado, como instante UTC. */
function nzMidnight(day: string) {
  const utc = Date.parse(`${day}T00:00:00Z`);
  const off = new Intl.DateTimeFormat("en-US", { timeZone: TZ, timeZoneName: "longOffset" })
    .formatToParts(new Date(utc + 12 * 3_600_000)).find((p) => p.type === "timeZoneName")?.value ?? "GMT+12:00";
  const m = off.match(/([+-])(\d{2}):?(\d{2})?/);
  const mins = m ? (m[1] === "-" ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] ?? 0)) : 720;
  return new Date(utc - mins * 60_000);
}

export function resolvePeriod(range?: string, from?: string, to?: string): Period {
  const today = nzDay();
  let key: RangeKey = (["today", "7d", "30d", "90d", "custom"] as const).includes(range as RangeKey) ? (range as RangeKey) : "30d";
  let fromDay = today, toDay = today;
  if (key === "custom" && isDay(from) && isDay(to)) {
    [fromDay, toDay] = from! <= to! ? [from!, to!] : [to!, from!];
    if (toDay > today) toDay = today;
    if (Date.parse(toDay) - Date.parse(fromDay) > 366 * DAY) fromDay = addDays(toDay, -365);
  } else {
    if (key === "custom") key = "30d";
    const n = key === "today" ? 1 : parseInt(key);
    fromDay = addDays(today, -(n - 1));
  }
  const days: string[] = [];
  for (let d = fromDay; d <= toDay; d = addDays(d, 1)) days.push(d);
  const len = days.length;
  const fmt = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-NZ", { day: "numeric", month: "short", year: d.slice(0, 4) === today.slice(0, 4) ? undefined : "numeric", timeZone: "UTC" });
  return {
    key, fromDay, toDay, days,
    from: nzMidnight(fromDay), to: nzMidnight(addDays(toDay, 1)),
    prevFrom: nzMidnight(addDays(fromDay, -len)), prevTo: nzMidnight(fromDay),
    label: len === 1 ? fmt(fromDay) : `${fmt(fromDay)} – ${fmt(toDay)}`,
  };
}

// ---------- tipos que a página usa ----------
export type Metric = {
  id: string;
  label: string;
  value: number;
  prev?: number;          // ausente = foto do momento ("now")
  format?: "int" | "money" | "rating" | "pct";
  hint?: string;
  series?: number[];      // um valor por dia do período
  goodWhenDown?: boolean; // ex.: pendências: cair é bom
  href?: string;
};
export type Section = { id: string; title: string; metrics: Metric[] };
export type Bar = { label: string; value: number; sub?: string; href?: string };
export type Breakdown = { id: string; title: string; hint?: string; bars: Bar[]; format?: "int" | "money" };

// ---------- consultas ----------
const TABLES = { User: "User", Ad: "Ad", Message: "Message", Conversation: "Conversation", Favorite: "Favorite", Deal: "Deal", Review: "Review", SellerVerification: "SellerVerification", Store: "Store" } as const;

/** Contagem diária (dia da NZ) de uma tabela, já alinhada aos dias do período. */
async function daily(table: keyof typeof TABLES, p: Period, extra = Prisma.empty): Promise<number[]> {
  const rows = await db.$queryRaw<{ d: string; n: number }[]>`
    SELECT to_char(("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE ${TZ}, 'YYYY-MM-DD') AS d, count(*)::int AS n
    FROM ${Prisma.raw(`"${TABLES[table]}"`)}
    WHERE "createdAt" >= ${p.from} AND "createdAt" < ${p.to} ${extra}
    GROUP BY 1`;
  const m = new Map(rows.map((r) => [r.d, r.n]));
  return p.days.map((d) => m.get(d) ?? 0);
}

async function dailyEvents(p: Period, where: Prisma.Sql, distinct = false): Promise<number[]> {
  const rows = await db.$queryRaw<{ d: string; n: number }[]>`
    SELECT to_char(("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE ${TZ}, 'YYYY-MM-DD') AS d,
           ${distinct ? Prisma.sql`count(DISTINCT visitor)::int` : Prisma.sql`count(*)::int`} AS n
    FROM "SiteEvent" WHERE "createdAt" >= ${p.from} AND "createdAt" < ${p.to} AND ${where}
    GROUP BY 1`;
  const m = new Map(rows.map((r) => [r.d, r.n]));
  return p.days.map((d) => m.get(d) ?? 0);
}

/** Visitantes: o código anônimo muda todo dia, então somamos os únicos de cada dia. */
async function visitors(from: Date, to: Date) {
  const [r] = await db.$queryRaw<{ n: number }[]>`
    SELECT count(*)::int AS n FROM (
      SELECT DISTINCT visitor, to_char(("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE ${TZ}, 'YYYY-MM-DD')
      FROM "SiteEvent" WHERE type = 'pageview' AND "createdAt" >= ${from} AND "createdAt" < ${to}) v`;
  return r?.n ?? 0;
}

const sum = (a: number[]) => a.reduce((s, n) => s + n, 0);

export async function loadMetrics(p: Period) {
  const cur = { gte: p.from, lt: p.to };
  const prev = { gte: p.prevFrom, lt: p.prevTo };
  const now = new Date();
  const both = <T>(f: (r: { gte: Date; lt: Date }) => Promise<T>) => Promise.all([f(cur), f(prev)]);
  const ev = (type: string, extra: Prisma.SiteEventWhereInput = {}) => (r: { gte: Date; lt: Date }) => db.siteEvent.count({ where: { type, createdAt: r, ...extra } });

  const [
    sPageviews, sVisitors, sSignups, sAds, sMessages, sConvos, sFavs, sDeals, sReviews, sVerif,
    pageviews, visits, listingViews, storeViews, searches, mobile,
    signups, totalUsers, verifNew, approved, pendingVerif, storesNew,
    adsNew, active, paused, soldCur, soldPrev, vehiclesNew, avgPrice,
    convos, messages, favs, shareListing, shareCard, cardClicks, qrScans,
    dealsNew, dealsConfirmed, dealValue, reviewsNew, ratingAgg, lowRatings,
    boosts, flash, coupons, brandNew, verifiedTotal, storesTotal, reportedOpen, reportsNew, reportVisits,
  ] = await Promise.all([
    dailyEvents(p, Prisma.sql`type = 'pageview'`),
    dailyEvents(p, Prisma.sql`type = 'pageview'`, true),
    daily("User", p), daily("Ad", p), daily("Message", p), daily("Conversation", p), daily("Favorite", p), daily("Deal", p), daily("Review", p), daily("SellerVerification", p),
    both(ev("pageview")),
    Promise.all([visitors(p.from, p.to), visitors(p.prevFrom, p.prevTo)]),
    both(ev("pageview", { path: { startsWith: "/listing/" } })),
    both(ev("pageview", { path: { startsWith: "/store/" } })),
    both(ev("search")),
    both(ev("pageview", { device: "mobile" })),
    both((r) => db.user.count({ where: { createdAt: r } })),
    db.user.count(),
    both((r) => db.sellerVerification.count({ where: { createdAt: r } })),
    both((r) => db.sellerVerification.count({ where: { status: "APPROVED", reviewedAt: r } })),
    db.sellerVerification.count({ where: { status: "PENDING" } }),
    both((r) => db.store.count({ where: { createdAt: r } })),
    both((r) => db.ad.count({ where: { createdAt: r } })),
    db.ad.count({ where: { status: "ACTIVE" } }),
    db.ad.count({ where: { status: "PAUSED" } }),
    db.ad.count({ where: { status: "SOLD", updatedAt: cur } }),
    db.ad.count({ where: { status: "SOLD", updatedAt: prev } }),
    both((r) => db.vehicle.count({ where: { createdAt: r } })),
    both((r) => db.ad.aggregate({ _avg: { priceCents: true }, where: { createdAt: r } }).then((a) => Math.round(a._avg.priceCents ?? 0))),
    both((r) => db.conversation.count({ where: { createdAt: r } })),
    both((r) => db.message.count({ where: { createdAt: r } })),
    both((r) => db.favorite.count({ where: { createdAt: r } })),
    both(ev("share_listing")),
    both(ev("share_card")),
    both(ev("pageview", { source: "card" })),
    both(ev("pageview", { source: "qr" })),
    both((r) => db.deal.count({ where: { createdAt: r } })),
    both((r) => db.deal.count({ where: { createdAt: r, buyerConfirmedAt: { not: null }, sellerConfirmedAt: { not: null } } })),
    both((r) => db.deal.aggregate({ _sum: { amountCents: true }, where: { createdAt: r, buyerConfirmedAt: { not: null }, sellerConfirmedAt: { not: null } } }).then((a) => a._sum.amountCents ?? 0)),
    both((r) => db.review.count({ where: { createdAt: r } })),
    both((r) => db.review.aggregate({ _avg: { rating: true }, where: { createdAt: r, removedAt: null } }).then((a) => a._avg.rating ?? 0)),
    both((r) => db.review.count({ where: { createdAt: r, rating: { lte: 2 } } })),
    db.ad.count({ where: { boostedUntil: { gt: now }, status: "ACTIVE" } }),
    db.ad.count({ where: { dealEndsAt: { gt: now }, status: "ACTIVE" } }),
    db.store.count({ where: { couponCode: { not: null } } }),
    both((r) => db.brandAsset.count({ where: { createdAt: r } })),
    db.sellerVerification.count({ where: { status: "APPROVED" } }),
    db.store.count(),
    db.review.count({ where: { reports: { some: { status: "OPEN" } } } }),
    both((r) => db.reviewReport.count({ where: { createdAt: r } })),
    both(ev("pageview", { path: "/report" })),
  ]);

  const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

  const sections: Section[] = [
    { id: "traffic", title: "Traffic", metrics: [
      { id: "visitors", label: "Visitors", value: visits[0], prev: visits[1], series: sVisitors, hint: "Unique visitors per day, added up. Anonymous: no cookies, no IP stored." },
      { id: "pageviews", label: "Page views", value: pageviews[0], prev: pageviews[1], series: sPageviews },
      { id: "listingViews", label: "Listing views", value: listingViews[0], prev: listingViews[1] },
      { id: "storeViews", label: "Store & card views", value: storeViews[0], prev: storeViews[1] },
      { id: "searches", label: "Searches", value: searches[0], prev: searches[1] },
      { id: "mobile", label: "On mobile", value: pct(mobile[0], pageviews[0]), prev: pct(mobile[1], pageviews[1]), format: "pct", hint: "Share of page views from phones and tablets." },
    ] },
    { id: "people", title: "People & sellers", metrics: [
      { id: "users", label: "Registered people", value: totalUsers, hint: "Right now" },
      { id: "signups", label: "New sign-ups (this period)", value: signups[0], prev: signups[1], series: sSignups },
      { id: "verifiedTotal", label: "Verified sellers", value: verifiedTotal, hint: "Right now" },
      { id: "storesTotal", label: "Stores", value: storesTotal, hint: "Right now" },
      { id: "verifNew", label: "Seller applications", value: verifNew[0], prev: verifNew[1], series: sVerif },
      { id: "approved", label: "Sellers approved", value: approved[0], prev: approved[1] },
      { id: "pendingVerif", label: "Awaiting verification", value: pendingVerif, hint: "Right now", goodWhenDown: true, href: "/admin/verifications" },
      { id: "storesNew", label: "New stores", value: storesNew[0], prev: storesNew[1] },
    ] },
    { id: "listings", title: "Listings", metrics: [
      { id: "adsNew", label: "New listings", value: adsNew[0], prev: adsNew[1], series: sAds },
      { id: "active", label: "Live listings", value: active, hint: "Right now" },
      { id: "sold", label: "Marked as sold", value: soldCur, prev: soldPrev },
      { id: "paused", label: "Paused listings", value: paused, hint: "Right now" },
      { id: "vehicles", label: "New vehicle listings", value: vehiclesNew[0], prev: vehiclesNew[1] },
      { id: "avgPrice", label: "Average asking price", value: avgPrice[0], prev: avgPrice[1], format: "money", hint: "Of new listings in the period." },
    ] },
    { id: "interactions", title: "Interactions", metrics: [
      { id: "convos", label: "Chats started", value: convos[0], prev: convos[1], series: sConvos },
      { id: "messages", label: "Messages sent", value: messages[0], prev: messages[1], series: sMessages },
      { id: "favs", label: "Saved (favourites)", value: favs[0], prev: favs[1], series: sFavs },
      { id: "shareListing", label: "Listing shares", value: shareListing[0], prev: shareListing[1] },
      { id: "shareCard", label: "Business card shares", value: shareCard[0], prev: shareCard[1] },
      { id: "cardClicks", label: "Card button clicks", value: cardClicks[0], prev: cardClicks[1], hint: "Visits that came from a seller's business card or card button." },
      { id: "qrScans", label: "QR code scans", value: qrScans[0], prev: qrScans[1] },
    ] },
    { id: "deals", title: "Receipts & reviews", metrics: [
      { id: "dealsNew", label: "Receipts created", value: dealsNew[0], prev: dealsNew[1], series: sDeals },
      { id: "dealsConfirmed", label: "Receipts confirmed", value: dealsConfirmed[0], prev: dealsConfirmed[1], hint: "Confirmed by buyer and seller." },
      { id: "dealValue", label: "Value of confirmed deals", value: dealValue[0], prev: dealValue[1], format: "money" },
      { id: "reviewsNew", label: "New reviews", value: reviewsNew[0], prev: reviewsNew[1], series: sReviews },
      { id: "reportedOpen", label: "Reported reviews to check", value: reportedOpen, hint: "Right now", goodWhenDown: true, href: "/admin/reviews" },
      { id: "reportsNew", label: "New review reports", value: reportsNew[0], prev: reportsNew[1], goodWhenDown: true },
      { id: "rating", label: "Average rating", value: ratingAgg[0], prev: ratingAgg[1], format: "rating" },
      { id: "lowRatings", label: "1–2 star reviews", value: lowRatings[0], prev: lowRatings[1], goodWhenDown: true, hint: "Worth a look: possible problem sellers." },
    ] },
    { id: "promo", title: "Promotions & moderation", metrics: [
      { id: "boosts", label: "Boosted listings", value: boosts, hint: "Right now" },
      { id: "flash", label: "Flash deals live", value: flash, hint: "Right now" },
      { id: "coupons", label: "Stores with a coupon", value: coupons, hint: "Right now" },
      { id: "brandNew", label: "New logos & cards", value: brandNew[0], prev: brandNew[1], hint: "They go live straight away: check them in Logos & cards.", href: "/admin/branding" },
      { id: "reportVisits", label: "Report page opened", value: reportVisits[0], prev: reportVisits[1], goodWhenDown: true, hint: "Reports themselves arrive by email: this counts how often someone opened “Report this listing / store”." },
    ] },
  ];

  // ---------- quebras e rankings ----------
  const [byCat, byCity, byRegion, ratingDist, sources, topAdViews, topSearchRows, topSellerRows, topPages] = await Promise.all([
    db.ad.groupBy({ by: ["categoryId"], where: { createdAt: cur }, _count: { _all: true } }),
    db.$queryRaw<{ label: string; n: number }[]>`SELECT initcap(lower(trim(city))) AS label, count(*)::int AS n FROM "Ad" WHERE "createdAt" >= ${p.from} AND "createdAt" < ${p.to} GROUP BY 1 ORDER BY 2 DESC LIMIT 10`,
    db.vehicle.groupBy({ by: ["region"], where: { ad: { status: "ACTIVE" } }, _count: { _all: true } }),
    db.review.groupBy({ by: ["rating"], where: { createdAt: cur }, _count: { _all: true } }),
    db.siteEvent.groupBy({ by: ["source"], where: { type: "pageview", createdAt: cur, source: { not: null } }, _count: { _all: true }, orderBy: { _count: { source: "desc" } }, take: 8 }),
    db.siteEvent.groupBy({ by: ["ref"], where: { type: "pageview", createdAt: cur, path: { startsWith: "/listing/" }, ref: { not: null } }, _count: { _all: true }, orderBy: { _count: { ref: "desc" } }, take: 10 }),
    // Só termos buscados por pelo menos 2 visitantes diferentes (nada que identifique uma pessoa).
    db.$queryRaw<{ label: string; n: number }[]>`SELECT query AS label, count(*)::int AS n FROM "SiteEvent" WHERE type = 'search' AND query IS NOT NULL AND "createdAt" >= ${p.from} AND "createdAt" < ${p.to} GROUP BY 1 HAVING count(DISTINCT visitor) >= 2 ORDER BY 2 DESC LIMIT 10`,
    db.deal.groupBy({ by: ["sellerId"], where: { createdAt: cur, buyerConfirmedAt: { not: null }, sellerConfirmedAt: { not: null } }, _count: { _all: true }, _sum: { amountCents: true }, orderBy: { _count: { sellerId: "desc" } }, take: 10 }),
    db.siteEvent.groupBy({ by: ["path"], where: { type: "pageview", createdAt: cur }, _count: { _all: true }, orderBy: { _count: { path: "desc" } }, take: 10 }),
  ]);

  const cats = await db.category.findMany({ select: { id: true, slug: true, name: true } });
  const catName = new Map(cats.map((c) => [c.id, c]));
  const order = new Map<string, number>(CATEGORIES.map((c, i) => [c.slug, i]));
  const adIds = topAdViews.map((r) => r.ref!) ;
  const ads = adIds.length ? await db.ad.findMany({ where: { id: { in: adIds } }, select: { id: true, title: true, _count: { select: { favorites: true, conversations: true } } } }) : [];
  const adMap = new Map(ads.map((a) => [a.id, a]));
  const sellerIds = topSellerRows.map((r) => r.sellerId);
  const sellers = sellerIds.length ? await db.user.findMany({ where: { id: { in: sellerIds } }, select: { id: true, name: true, store: { select: { name: true, slug: true } } } }) : [];
  const sellerMap = new Map(sellers.map((s) => [s.id, s]));
  const REGION = (r: string) => r.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  const breakdowns: Breakdown[] = [
    { id: "cat", title: "New listings by category", bars: byCat.map((r) => ({ label: catName.get(r.categoryId)?.name ?? "Other", value: r._count._all, slug: catName.get(r.categoryId)?.slug ?? "" }))
      .sort((a, b) => b.value - a.value || (order.get(a.slug) ?? 99) - (order.get(b.slug) ?? 99)).map(({ label, value }) => ({ label, value })) },
    { id: "city", title: "New listings by town / city", bars: byCity.map((r) => ({ label: r.label || "—", value: r.n })) },
    { id: "region", title: "Live vehicles by region", hint: "Right now", bars: byRegion.map((r) => ({ label: REGION(r.region), value: r._count._all })).sort((a, b) => b.value - a.value) },
    { id: "stars", title: "Reviews by stars", bars: [5, 4, 3, 2, 1].map((s) => ({ label: `${s} ★`, value: ratingDist.find((r) => r.rating === s)?._count._all ?? 0 })) },
    { id: "sources", title: "Where visitors came from", hint: "QR = QR code scans, card = business card button. Visits typed in directly are not listed.", bars: sources.map((r) => ({ label: r.source === "qr" ? "QR code" : r.source === "card" ? "Business card" : r.source!, value: r._count._all })) },
    { id: "pages", title: "Most visited pages", bars: topPages.map((r) => ({ label: r.path ?? "/", value: r._count._all, href: r.path ?? "/" })) },
  ];
  const rankings: Breakdown[] = [
    { id: "topAds", title: "Most viewed listings", bars: topAdViews.map((r) => { const a = adMap.get(r.ref!); return { label: a?.title ?? "(deleted listing)", value: r._count._all, sub: a ? `${a._count.favorites} saved · ${a._count.conversations} chats` : undefined, href: a ? `/listing/${a.id}` : undefined }; }) },
    { id: "topSellers", title: "Top sellers (confirmed receipts)", bars: topSellerRows.map((r) => { const s = sellerMap.get(r.sellerId); return { label: s?.store?.name ?? s?.name?.split(" ")[0] ?? "Seller", value: r._count._all, sub: `$${Math.round((r._sum.amountCents ?? 0) / 100).toLocaleString("en-NZ")} in deals`, href: s?.store ? `/store/${s.store.slug}` : `/seller/${r.sellerId}` }; }) },
    { id: "topSearches", title: "Top searches", hint: "Only terms searched by 2 or more different visitors.", bars: topSearchRows.map((r) => ({ label: r.label, value: r.n, href: `/search?q=${encodeURIComponent(r.label)}` })) },
  ];

  return { sections, breakdowns, rankings, totals: { pageviews: sum(sPageviews) } };
}
