// Catálogo da seção Vehicles: junta os anúncios reais (banco) com os carros de EXEMPLO.
// DEMO_VEHICLES = true mostra carros fictícios (marcados "Example") para visualizar o layout.
// Antes de abrir o site ao público, mude para false.
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { artUrl, BODY_ART, type Body } from "./carArt";
import { isBoosted } from "./promo";

export const DEMO_VEHICLES = true;

export type VItem = {
  id: string; href: string; demo: boolean;
  title: string; make: string; model: string; variant: string | null; year: number; odometerKm: number;
  bodyType: string; transmission: string; fuel: string; drive: string | null; engineCc: number | null;
  importHistory: string; sellerType: string; region: string; city: string;
  priceCents: number; dealPriceCents: number | null; dealEndsAt: Date | null; boostedUntil: Date | null;
  images: string[]; createdAt: Date; wofExpiry: Date | null; dealer: string | null;
};

export type Filters = {
  q?: string; make?: string; model?: string; region?: string; seller?: string; trans?: string;
  body?: string[]; fuel?: string[]; yfrom?: number; yto?: number; pmin?: number; pmax?: number; kmax?: number;
  wof?: boolean; nznew?: boolean;
};

// ---------- Carros de exemplo ----------
type DemoSeed = [string, string, string, number, number, string, string, string, number, string, string, string | null, string, number];
//            make     model   variant year  km      body    trans   fuel   price  region  city   dealer   colour  hours ago
const SEEDS: DemoSeed[] = [
  ["Toyota", "RAV4", "GXL Hybrid AWD", 2022, 28500, "SUV", "AUTOMATIC", "HYBRID", 46990, "AUCKLAND", "Albany", "Harbourside Motors", "1f6feb", 2],
  ["Ford", "Ranger", "XLT 4x4 Double Cab", 2021, 61200, "UTE", "AUTOMATIC", "DIESEL", 52490, "WAIKATO", "Hamilton", null, "f2f2f2", 5],
  ["Tesla", "Model 3", "Long Range", 2021, 39800, "SEDAN", "AUTOMATIC", "ELECTRIC", 42990, "AUCKLAND", "Ponsonby", null, "c0392b", 8],
  ["Mazda", "CX-5", "Takami AWD", 2020, 54100, "SUV", "AUTOMATIC", "PETROL", 35990, "CANTERBURY", "Christchurch", "Southern Cross Cars", "8e1b2a", 11],
  ["Toyota", "Corolla", "GX Hatch Hybrid", 2019, 72300, "HATCHBACK", "AUTOMATIC", "HYBRID", 23490, "WELLINGTON", "Lower Hutt", null, "c7ccd6", 14],
  ["Suzuki", "Swift", "GLX", 2018, 66800, "HATCHBACK", "AUTOMATIC", "PETROL", 15990, "OTAGO", "Dunedin", null, "e67e22", 20],
  ["BYD", "Atto 3", "Extended Range", 2023, 12400, "SUV", "AUTOMATIC", "ELECTRIC", 41990, "AUCKLAND", "Mt Wellington", "Harbourside Motors", "00a896", 26],
  ["Toyota", "Hilux", "SR5 Cruiser 4WD", 2020, 88900, "UTE", "AUTOMATIC", "DIESEL", 49990, "BAY_OF_PLENTY", "Tauranga", "Capital Car Co", "222831", 30],
  ["Mitsubishi", "Outlander", "PHEV VRX", 2022, 34500, "SUV", "AUTOMATIC", "PLUGIN_HYBRID", 44990, "WELLINGTON", "Wellington", "Capital Car Co", "7f8c8d", 36],
  ["Volkswagen", "Golf", "R-Line", 2019, 47600, "HATCHBACK", "AUTOMATIC", "PETROL", 27990, "CANTERBURY", "Rolleston", "Southern Cross Cars", "f2f2f2", 44],
  ["Subaru", "Outback", "Premium AWD", 2018, 98200, "STATION_WAGON", "AUTOMATIC", "PETROL", 25990, "NELSON", "Richmond", null, "2e5e4e", 52],
  ["Toyota", "Hiace", "ZX Diesel", 2017, 162000, "VAN", "AUTOMATIC", "DIESEL", 33990, "AUCKLAND", "Penrose", null, "f2f2f2", 60],
  ["Mazda", "MX-5", "Limited", 2017, 41000, "CONVERTIBLE", "MANUAL", "PETROL", 29990, "HAWKES_BAY", "Napier", null, "b3261e", 70],
  ["Honda", "Fit", "Hybrid", 2016, 84500, "HATCHBACK", "AUTOMATIC", "HYBRID", 12490, "MANAWATU_WHANGANUI", "Palmerston North", null, "2d6bff", 80],
  ["Kia", "Sportage", "LX Urban", 2021, 39900, "SUV", "AUTOMATIC", "PETROL", 32990, "AUCKLAND", "Manukau", "Harbourside Motors", "3b3f46", 90],
  ["Hyundai", "Ioniq 5", "Limited AWD", 2022, 21800, "SUV", "AUTOMATIC", "ELECTRIC", 54990, "CANTERBURY", "Christchurch", "Southern Cross Cars", "9aa5b1", 100],
];

export const DEMO_DEALERS = [
  { name: "Harbourside Motors", city: "Auckland", blurb: "Hybrids, EVs and family SUVs. 7-day exchange on every car.", colour: "#1f6feb" },
  { name: "Southern Cross Cars", city: "Christchurch", blurb: "Canterbury's European and AWD specialists since 2009.", colour: "#00a896" },
  { name: "Capital Car Co", city: "Wellington", blurb: "Utes, plug-in hybrids and fleet vehicles. Finance-friendly.", colour: "#ff5a1f" },
];

const demoImages = (body: Body, colour: string) => [
  artUrl(body, colour, 0, "z"), artUrl(body, colour, 2, "z"), artUrl(body, colour, 1, "fz"), artUrl(body, colour, 4, "z"), artUrl(body, colour, 3, "z"), artUrl(body, colour, 0, "f"),
];

export const DEMO: VItem[] = SEEDS.map(([make, model, variant, year, km, body, trans, fuel, price, region, city, dealer, colour, hours], i) => {
  const slug = `${make}-${model}-${year}`.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return {
    id: `demo-${slug}`, href: `/vehicles/example/${slug}`, demo: true,
    title: `${year} ${make} ${model} ${variant}`, make, model, variant, year, odometerKm: km,
    bodyType: body, transmission: trans, fuel, drive: /AWD|4x4|4WD/.test(variant) ? (body === "UTE" ? "4WD" : "AWD") : "2WD",
    engineCc: fuel === "ELECTRIC" ? null : body === "UTE" ? 2800 : body === "VAN" ? 2800 : 1800,
    importHistory: i % 3 === 2 ? "IMPORTED" : "NZ_NEW", sellerType: dealer ? "TRADER" : "PRIVATE", region, city,
    priceCents: price * 100, dealPriceCents: i === 3 ? (price - 2000) * 100 : null, dealEndsAt: i === 3 ? new Date(Date.now() + 40 * 3600e3) : null,
    boostedUntil: i === 0 || i === 6 ? new Date(Date.now() + 5 * 864e5) : null,
    images: demoImages(BODY_ART[body] ?? "sedan", colour), createdAt: new Date(Date.now() - hours * 3600e3),
    wofExpiry: new Date(Date.now() + (120 + i * 9) * 864e5), dealer,
  };
});
export const demoBySlug = (slug: string) => DEMO.find((d) => d.href.endsWith(`/${slug}`)) ?? null;

// ---------- Banco ----------
const select = {
  id: true, title: true, priceCents: true, dealPriceCents: true, dealEndsAt: true, boostedUntil: true, images: true, city: true, createdAt: true,
  vehicle: { select: { make: true, model: true, variant: true, year: true, odometerKm: true, bodyType: true, transmission: true, fuel: true, drive: true, engineCc: true, importHistory: true, sellerType: true, region: true, wofExpiry: true } },
  seller: { select: { store: { select: { name: true } } } },
} satisfies Prisma.AdSelect;
type Row = Prisma.AdGetPayload<{ select: typeof select }>;

const fromRow = (a: Row): VItem => {
  const v = a.vehicle!;
  return {
    id: a.id, href: `/listing/${a.id}`, demo: false, title: a.title, ...v, priceCents: a.priceCents, dealPriceCents: a.dealPriceCents,
    dealEndsAt: a.dealEndsAt, boostedUntil: a.boostedUntil, images: a.images, city: a.city, createdAt: a.createdAt,
    dealer: v.sellerType === "TRADER" ? a.seller.store?.name ?? null : null,
  };
};

function dbWhere(f: Filters): Prisma.AdWhereInput {
  return {
    status: "ACTIVE",
    vehicle: {
      ...(f.make && { make: { equals: f.make, mode: "insensitive" } }),
      ...(f.model && { model: { contains: f.model, mode: "insensitive" } }),
      ...(f.region && { region: f.region }),
      ...(f.seller && { sellerType: f.seller }),
      ...(f.trans && { transmission: f.trans }),
      ...(f.body?.length && { bodyType: { in: f.body } }),
      ...(f.fuel?.length && { fuel: { in: f.fuel } }),
      ...(f.nznew && { importHistory: "NZ_NEW" }),
      ...(f.wof && { wofExpiry: { gt: new Date() } }),
      year: { gte: f.yfrom, lte: f.yto },
      odometerKm: { lte: f.kmax },
    },
    priceCents: { gte: f.pmin ? f.pmin * 100 : undefined, lte: f.pmax ? f.pmax * 100 : undefined },
    ...(f.q && { OR: [{ title: { contains: f.q, mode: "insensitive" } }, { description: { contains: f.q, mode: "insensitive" } }] }),
  };
}

function demoMatch(d: VItem, f: Filters) {
  const has = (a: string, b?: string) => !b || a.toLowerCase().includes(b.toLowerCase());
  return (!f.make || d.make.toLowerCase() === f.make.toLowerCase()) && has(d.model, f.model) && (!f.region || d.region === f.region)
    && (!f.seller || d.sellerType === f.seller) && (!f.trans || d.transmission === f.trans)
    && (!f.body?.length || f.body.includes(d.bodyType)) && (!f.fuel?.length || f.fuel.includes(d.fuel))
    && (!f.nznew || d.importHistory === "NZ_NEW") && (!f.yfrom || d.year >= f.yfrom) && (!f.yto || d.year <= f.yto)
    && (!f.kmax || d.odometerKm <= f.kmax) && (!f.pmin || d.priceCents >= f.pmin * 100) && (!f.pmax || d.priceCents <= f.pmax * 100)
    && (!f.q || has(d.title, f.q));
}

const SORTERS: Record<string, (a: VItem, b: VItem) => number> = {
  recent: (a, b) => Number(isBoosted(b)) - Number(isBoosted(a)) || b.createdAt.getTime() - a.createdAt.getTime(),
  price_asc: (a, b) => a.priceCents - b.priceCents,
  price_desc: (a, b) => b.priceCents - a.priceCents,
  km_asc: (a, b) => a.odometerKm - b.odometerKm,
  year_desc: (a, b) => b.year - a.year,
  year_asc: (a, b) => a.year - b.year,
};

/** Busca com filtros (reais + exemplo), já ordenada. Limite de 600 reais por busca. */
export async function searchVehicles(f: Filters, sort = "recent") {
  const rows = await db.ad.findMany({ where: dbWhere(f), select, orderBy: { createdAt: "desc" }, take: 600 });
  const items = [...rows.map(fromRow), ...(DEMO_VEHICLES ? DEMO.filter((d) => demoMatch(d, f)) : [])];
  return items.sort(SORTERS[sort] ?? SORTERS.recent);
}

/** Pool para o selo de preço: (marca, modelo, ano, preço) de todos os anúncios ativos. */
export async function pricePool() {
  const rows = await db.vehicle.findMany({ where: { ad: { status: "ACTIVE" } }, select: { adId: true, make: true, model: true, year: true, ad: { select: { priceCents: true } } }, take: 5000 });
  const pool = rows.map((r) => ({ id: r.adId, make: r.make, model: r.model, year: r.year, priceCents: r.ad.priceCents }));
  if (DEMO_VEHICLES) pool.push(...DEMO.map((d) => ({ id: d.id, make: d.make, model: d.model, year: d.year, priceCents: d.priceCents })));
  return pool;
}
