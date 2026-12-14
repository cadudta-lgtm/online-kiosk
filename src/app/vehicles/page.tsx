import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { BadgeCheck, CarFront, FileSearch, ShieldCheck } from "lucide-react";
import { db } from "@/lib/db";
import { savedIds } from "@/lib/saved";
import { isBoosted } from "@/lib/promo";
import { priceGuides } from "@/lib/vehicleData";
import { VehicleCard } from "@/components/VehicleCard";
import { BODY_TYPES, FUELS, MAKES, REGIONS, TRANSMISSIONS, labelOf } from "@/lib/vehicles";

export const dynamic = "force-dynamic";
export const metadata = { title: "Cars for sale in New Zealand · Kiosk Motors" };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const many = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? [v] : []).filter(Boolean);
const num = (v: string) => (v && Number.isFinite(Number(v.replace(/[\s,$]/g, ""))) ? Number(v.replace(/[\s,$]/g, "")) : undefined);

const SORTS = [
  ["recent", "Newest listings"], ["price_asc", "Lowest price"], ["price_desc", "Highest price"],
  ["km_asc", "Lowest kms"], ["year_desc", "Newest year"], ["year_asc", "Oldest year"],
] as const;
const PAGE = 24;
const YEARS = Array.from({ length: 40 }, (_, i) => new Date().getFullYear() + 1 - i);
const PRICES = [3000, 5000, 8000, 10000, 15000, 20000, 25000, 30000, 40000, 50000, 75000, 100000];
const KMS = [20000, 50000, 80000, 100000, 150000, 200000];

export default async function VehiclesPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const f = {
    q: one(sp.q).trim(), make: one(sp.make), model: one(sp.model).trim(), region: one(sp.region), seller: one(sp.seller),
    yfrom: num(one(sp.yfrom)), yto: num(one(sp.yto)), pmin: num(one(sp.pmin)), pmax: num(one(sp.pmax)), kmax: num(one(sp.kmax)),
    body: many(sp.body), fuel: many(sp.fuel), trans: one(sp.trans), wof: one(sp.wof) === "1", nznew: one(sp.nznew) === "1",
    sort: one(sp.sort) || "recent", page: Math.max(1, num(one(sp.page)) ?? 1),
  };

  const vehicle: Prisma.VehicleWhereInput = {
    ...(f.make && { make: { equals: f.make, mode: "insensitive" } }),
    ...(f.model && { model: { contains: f.model, mode: "insensitive" } }),
    ...(f.region && { region: f.region }),
    ...(f.seller && { sellerType: f.seller }),
    ...(f.trans && { transmission: f.trans }),
    ...(f.body.length && { bodyType: { in: f.body } }),
    ...(f.fuel.length && { fuel: { in: f.fuel } }),
    ...(f.nznew && { importHistory: "NZ_NEW" }),
    ...(f.wof && { wofExpiry: { gt: new Date() } }),
    year: { gte: f.yfrom, lte: f.yto },
    odometerKm: { lte: f.kmax },
  };
  const where: Prisma.AdWhereInput = {
    status: "ACTIVE",
    vehicle,
    priceCents: { gte: f.pmin ? f.pmin * 100 : undefined, lte: f.pmax ? f.pmax * 100 : undefined },
    ...(f.q && { OR: [{ title: { contains: f.q, mode: "insensitive" } }, { description: { contains: f.q, mode: "insensitive" } }] }),
  };
  const orderBy: Prisma.AdOrderByWithRelationInput[] = {
    recent: [{ createdAt: "desc" as const }],
    price_asc: [{ priceCents: "asc" as const }],
    price_desc: [{ priceCents: "desc" as const }],
    km_asc: [{ vehicle: { odometerKm: "asc" as const } }],
    year_desc: [{ vehicle: { year: "desc" as const } }, { createdAt: "desc" as const }],
    year_asc: [{ vehicle: { year: "asc" as const } }],
  }[f.sort] ?? [{ createdAt: "desc" }];

  const [total, found, makeFacets, saved] = await Promise.all([
    db.ad.count({ where }),
    db.ad.findMany({ where, include: { vehicle: { select: { make: true, model: true, year: true, odometerKm: true, transmission: true, fuel: true, region: true, sellerType: true, importHistory: true } } }, orderBy, skip: (f.page - 1) * PAGE, take: PAGE }),
    db.vehicle.groupBy({ by: ["make"], where: { ad: { status: "ACTIVE" } }, _count: { _all: true }, orderBy: { _count: { make: "desc" } }, take: 40 }),
    savedIds(),
  ]);
  // Destacados (boost) sobem só na ordem padrão.
  const ads = f.sort === "recent" ? [...found].sort((a, b) => Number(isBoosted(b)) - Number(isBoosted(a))) : found;
  const guides = await priceGuides(ads.map((a) => ({ adId: a.id, make: a.vehicle!.make, model: a.vehicle!.model, year: a.vehicle!.year, priceCents: a.priceCents })));

  const facetCount = new Map(makeFacets.map((m) => [m.make, m._count._all]));
  const makes = [...new Set([...makeFacets.map((m) => m.make), ...Object.keys(MAKES).filter((m) => m !== "Other")])];
  const modelList = f.make ? MAKES[f.make] ?? [] : [];
  const pages = Math.ceil(total / PAGE);
  const filtered = Object.entries(sp).some(([k, v]) => !["sort", "page"].includes(k) && many(v).length > 0);

  const qs = (patch: Record<string, string | null>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) for (const x of many(v)) p.append(k, x);
    for (const [k, v] of Object.entries(patch)) { p.delete(k); if (v) p.set(k, v); }
    const s = p.toString();
    return s ? `/vehicles?${s}` : "/vehicles";
  };
  const back = qs({});

  return (
    <div className="motors">
      <section className="motors-hero">
        <div>
          <span className="kicker kicker-light">Kiosk Motors</span>
          <h1>Find your next car, the safe way.</h1>
          <p>Every vehicle is listed with its NZ plate by an ID-verified seller. Signed-in buyers get a free vehicle check: WoF, rego, stolen status and more.</p>
        </div>
        <form className="motors-quick" action="/vehicles">
          <select name="make" defaultValue={f.make} aria-label="Make">
            <option value="">Any make</option>
            {makes.map((m) => <option key={m} value={m}>{m}{facetCount.get(m) ? ` (${facetCount.get(m)})` : ""}</option>)}
          </select>
          <input name="model" defaultValue={f.model} placeholder="Model" aria-label="Model" list="qmodels" />
          <datalist id="qmodels">{modelList.map((m) => <option key={m} value={m} />)}</datalist>
          <select name="pmax" defaultValue={f.pmax ?? ""} aria-label="Max price">
            <option value="">Any price</option>
            {PRICES.map((p) => <option key={p} value={p}>Up to ${p.toLocaleString("en-NZ")}</option>)}
          </select>
          <select name="region" defaultValue={f.region} aria-label="Region">
            <option value="">All of NZ</option>
            {REGIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <button className="btn-accent">Search {total > 0 ? `${total} vehicles` : ""}</button>
        </form>
        <ul className="motors-trust">
          <li><ShieldCheck size={18} aria-hidden="true" /> ID-verified sellers</li>
          <li><FileSearch size={18} aria-hidden="true" /> Free vehicle check</li>
          <li><BadgeCheck size={18} aria-hidden="true" /> Dealers show their CIN</li>
          <li><Link href="/vehicles/sell"><CarFront size={18} aria-hidden="true" /> Sell your car free →</Link></li>
        </ul>
      </section>

      <nav className="body-tiles" aria-label="Body type">
        {BODY_TYPES.slice(0, 8).map(([v, l]) => (
          <Link key={v} href={qs({ body: f.body.length === 1 && f.body[0] === v ? null : v, page: null })} className={f.body.includes(v) ? "on" : ""}>{l}</Link>
        ))}
        <Link href={qs({ fuel: f.fuel.includes("ELECTRIC") ? null : "ELECTRIC", page: null })} className={f.fuel.includes("ELECTRIC") ? "on" : ""}>⚡ Electric</Link>
      </nav>

      <div className="with-sidebar">
        <form className="filters vfilters" action="/vehicles">
          <div className="row-between"><strong>Filters</strong>{filtered && <Link href="/vehicles" className="muted">Clear all</Link>}</div>
          <input name="q" defaultValue={f.q} placeholder="Keyword (e.g. towbar)" aria-label="Keyword" />
          <label>Make
            <select name="make" defaultValue={f.make}>
              <option value="">Any</option>
              {makes.map((m) => <option key={m} value={m}>{m}{facetCount.get(m) ? ` (${facetCount.get(m)})` : ""}</option>)}
            </select>
          </label>
          <label>Model<input name="model" defaultValue={f.model} list="qmodels" placeholder="Any" /></label>
          <span className="flabel">Year</span>
          <div className="row">
            <select name="yfrom" defaultValue={f.yfrom ?? ""} aria-label="Year from"><option value="">From</option>{YEARS.map((y) => <option key={y}>{y}</option>)}</select>
            <select name="yto" defaultValue={f.yto ?? ""} aria-label="Year to"><option value="">To</option>{YEARS.map((y) => <option key={y}>{y}</option>)}</select>
          </div>
          <span className="flabel">Price (NZ$)</span>
          <div className="row">
            <input name="pmin" defaultValue={f.pmin ?? ""} placeholder="Min" inputMode="numeric" aria-label="Minimum price" />
            <input name="pmax" defaultValue={f.pmax ?? ""} placeholder="Max" inputMode="numeric" aria-label="Maximum price" />
          </div>
          <label>Max kms
            <select name="kmax" defaultValue={f.kmax ?? ""}><option value="">Any</option>{KMS.map((k) => <option key={k} value={k}>Up to {k.toLocaleString("en-NZ")} km</option>)}</select>
          </label>
          <label>Transmission
            <select name="trans" defaultValue={f.trans}><option value="">Any</option>{TRANSMISSIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          </label>
          <fieldset><legend>Fuel</legend>
            {FUELS.map(([v, l]) => <label key={v} className="inline"><input type="checkbox" name="fuel" value={v} defaultChecked={f.fuel.includes(v)} /> {l}</label>)}
          </fieldset>
          <fieldset><legend>Body type</legend>
            {BODY_TYPES.map(([v, l]) => <label key={v} className="inline"><input type="checkbox" name="body" value={v} defaultChecked={f.body.includes(v)} /> {l}</label>)}
          </fieldset>
          <label>Region
            <select name="region" defaultValue={f.region}><option value="">All of NZ</option>{REGIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          </label>
          <label>Seller
            <select name="seller" defaultValue={f.seller}><option value="">Private and dealers</option><option value="PRIVATE">Private only</option><option value="TRADER">Dealers only</option></select>
          </label>
          <label className="inline"><input type="checkbox" name="wof" value="1" defaultChecked={f.wof} /> Current WoF</label>
          <label className="inline"><input type="checkbox" name="nznew" value="1" defaultChecked={f.nznew} /> NZ new only</label>
          {f.sort !== "recent" && <input type="hidden" name="sort" value={f.sort} />}
          <button className="btn-dark">Show results</button>
        </form>

        <section>
          <div className="row-between results-head">
            <h2>{total.toLocaleString("en-NZ")} {total === 1 ? "vehicle" : "vehicles"}{f.make ? ` · ${f.make}${f.model ? ` ${f.model}` : ""}` : ""}{f.region ? ` in ${labelOf(REGIONS, f.region)}` : ""}</h2>
            <nav className="sort-links" aria-label="Sort">
              {SORTS.map(([v, l]) => <Link key={v} href={qs({ sort: v === "recent" ? null : v, page: null })} className={f.sort === v ? "on" : ""}>{l}</Link>)}
            </nav>
          </div>
          {ads.length === 0 ? (
            <div className="box empty-motors">
              <p><b>No vehicles match these filters yet.</b></p>
              <p className="muted">Try removing a filter, or <Link href="/vehicles/sell">be the first to list one</Link>.</p>
            </div>
          ) : (
            <div className="vgrid">
              {ads.map((a) => <VehicleCard key={a.id} ad={a} guide={guides.get(a.id) ?? null} saved={saved.has(a.id)} back={back} />)}
            </div>
          )}
          {pages > 1 && (
            <nav className="pager" aria-label="Pages">
              {f.page > 1 && <Link href={qs({ page: String(f.page - 1) })}>← Previous</Link>}
              <span className="muted">Page {f.page} of {pages}</span>
              {f.page < pages && <Link href={qs({ page: String(f.page + 1) })}>Next →</Link>}
            </nav>
          )}
          <p className="muted small-print">Price labels compare each vehicle with similar ones on Kiosk (same make and model, ±2 years). They're a guide only, not a valuation.</p>
        </section>
      </div>
    </div>
  );
}
