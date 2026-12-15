import Link from "next/link";
import { ArrowRight, BadgeCheck, Calculator, CarFront, ClipboardCheck, FileSearch, Search, ShieldCheck, SlidersHorizontal, Store, X, Zap } from "lucide-react";
import { savedIds } from "@/lib/saved";
import { priceGuidesFor } from "@/lib/vehicleData";
import { DEMO_DEALERS, DEMO_VEHICLES, searchVehicles, type Filters, type VItem } from "@/lib/vehicleCatalog";
import { artUrl } from "@/lib/carArt";
import { VRow, VTile } from "@/components/VehicleCard";
import { FinanceCalculator } from "@/components/FinanceCalculator";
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
const PAGE = 20;
const YEARS = Array.from({ length: 40 }, (_, i) => new Date().getFullYear() + 1 - i);
const PRICES = [5000, 8000, 10000, 15000, 20000, 25000, 30000, 40000, 50000, 75000, 100000];
const KMS = [20000, 50000, 80000, 100000, 150000, 200000];
const BANDS: [string, number | undefined, number | undefined][] = [
  ["Under $10k", undefined, 10000], ["$10k – $20k", 10000, 20000], ["$20k – $30k", 20000, 30000],
  ["$30k – $45k", 30000, 45000], ["$45k – $60k", 45000, 60000], ["$60k +", 60000, undefined],
];
const BODY_TILES: [string, string, Parameters<typeof artUrl>[0], string][] = [
  ["SUV", "body=SUV", "suv", "2d6bff"], ["Ute", "body=UTE", "ute", "ff5a1f"], ["Hatchback", "body=HATCHBACK", "hatch", "00a896"],
  ["Sedan", "body=SEDAN", "sedan", "14213d"], ["Station wagon", "body=STATION_WAGON", "wagon", "7b2ff7"], ["Van", "body=VAN", "van", "9aa5b1"],
  ["Coupe", "body=COUPE&body=CONVERTIBLE", "coupe", "ff2e63"], ["Electric", "fuel=ELECTRIC", "sedan", "00c2a8"],
];
const TOP_MAKES = ["Toyota", "Mazda", "Ford", "Nissan", "Honda", "Mitsubishi", "Suzuki", "Subaru", "Hyundai", "Kia", "Volkswagen", "Tesla", "BYD", "MG"];

export default async function VehiclesPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const f: Filters & { sort: string; page: number } = {
    q: one(sp.q).trim(), make: one(sp.make), model: one(sp.model).trim(), region: one(sp.region), seller: one(sp.seller), trans: one(sp.trans),
    yfrom: num(one(sp.yfrom)), yto: num(one(sp.yto)), pmin: num(one(sp.pmin)), pmax: num(one(sp.pmax)), kmax: num(one(sp.kmax)),
    body: many(sp.body), fuel: many(sp.fuel), wof: one(sp.wof) === "1", nznew: one(sp.nznew) === "1",
    sort: one(sp.sort) || "recent", page: Math.max(1, num(one(sp.page)) ?? 1),
  };
  const searching = Object.keys(sp).some((k) => k !== "page" && many(sp[k]).length > 0);
  const all = await searchVehicles(searching ? f : {}, f.sort);
  return searching ? <Results sp={sp} f={f} items={all} /> : <Hub items={all} />;
}

/* ===================== Página inicial de Vehicles ===================== */

async function Hub({ items }: { items: VItem[] }) {
  const latest = items.slice(0, 8);
  const green = items.filter((v) => ["ELECTRIC", "HYBRID", "PLUGIN_HYBRID"].includes(v.fuel)).slice(0, 8);
  const utes = items.filter((v) => v.bodyType === "UTE" || v.bodyType === "SUV").slice(0, 8);
  const guides = await priceGuidesFor([...latest, ...green, ...utes]);
  const makeCount = new Map<string, number>();
  for (const v of items) makeCount.set(v.make, (makeCount.get(v.make) ?? 0) + 1);
  const rail = (list: VItem[]) => <div className="mrail">{list.map((v) => <VTile key={v.id} v={v} guide={guides.get(v.id) ?? null} />)}</div>;

  return (
    <div className="motors">
      <section className="mhero">
        <div className="mhero-copy">
          <span className="kicker kicker-light">Kiosk Motors</span>
          <h1>New Zealand&apos;s safest way to buy a car.</h1>
          <p>ID-verified sellers, the NZ plate on every listing and a free vehicle check for buyers.</p>
        </div>
        <div className="mhero-art" aria-hidden="true"><img src={artUrl("suv", "ff5a1f", "x")} alt="" /></div>
        <SearchCard total={items.length} />
      </section>

      <ul className="mtrust">
        <li><ShieldCheck size={22} aria-hidden="true" /><span><b>ID-verified sellers</b>Driver licence or passport checked</span></li>
        <li><FileSearch size={22} aria-hidden="true" /><span><b>Free vehicle check</b>WoF, rego, stolen, money owing</span></li>
        <li><BadgeCheck size={22} aria-hidden="true" /><span><b>Dealers show their CIN</b>As the Motor Vehicle Sales Act requires</span></li>
        <li><CarFront size={22} aria-hidden="true" /><span><b>Sell for free</b>No listing fees, no commission</span></li>
      </ul>

      <section className="mblock">
        <div className="mhead"><h2>Browse by body type</h2></div>
        <nav className="mbodies" aria-label="Body type">
          {BODY_TILES.map(([label, qs, body, colour]) => (
            <Link key={label} href={`/vehicles?${qs}`} className="mbody">
              <img src={artUrl(body, colour, "x")} alt="" />
              <span>{label === "Electric" && <Zap size={14} aria-hidden="true" />}{label}</span>
            </Link>
          ))}
        </nav>
      </section>

      <section className="mblock">
        <div className="mhead"><h2>Popular makes</h2><Link href="/vehicles?all=1" className="see-more">All vehicles <span>→</span></Link></div>
        <nav className="mmakes" aria-label="Makes">
          {TOP_MAKES.map((m) => (
            <Link key={m} href={`/vehicles?make=${encodeURIComponent(m)}`} className="mmake">
              <span className="mmono" aria-hidden="true">{m.length <= 3 ? m : m[0]}</span>
              <span><b>{m}</b><small>{makeCount.get(m) ? `${makeCount.get(m)} for sale` : "See listings"}</small></span>
            </Link>
          ))}
        </nav>
      </section>

      <section className="mblock">
        <div className="mhead"><h2>Shop by price</h2></div>
        <nav className="mbands" aria-label="Price ranges">
          {BANDS.map(([label, min, max]) => (
            <Link key={label} href={`/vehicles?${new URLSearchParams({ ...(min ? { pmin: String(min) } : {}), ...(max ? { pmax: String(max) } : {}) })}`}>{label}</Link>
          ))}
        </nav>
      </section>

      <section className="mblock">
        <div className="mhead"><div><h2>Just listed</h2><p className="muted">Fresh vehicles from across the motu.</p></div><Link href="/vehicles?all=1" className="see-more">See all {items.length} <span>→</span></Link></div>
        {rail(latest)}
      </section>

      <section className="mblock msell">
        <div>
          <span className="kicker kicker-light">Sell your car</span>
          <h2>List it free in 5 minutes.</h2>
          <ol><li>Enter your plate and the details</li><li>Add your photos</li><li>Chat with buyers on Kiosk</li></ol>
          <Link href="/vehicles/sell" className="btn-accent">Sell my car <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        <img src={artUrl("hatch", "ffc83d", "x")} alt="" aria-hidden="true" />
      </section>

      {green.length > 0 && (
        <section className="mblock">
          <div className="mhead"><div><h2><Zap size={22} aria-hidden="true" /> Electric &amp; hybrid</h2><p className="muted">Cheaper to run, kinder to Aotearoa.</p></div><Link href="/vehicles?fuel=ELECTRIC&fuel=HYBRID&fuel=PLUGIN_HYBRID" className="see-more">See all <span>→</span></Link></div>
          {rail(green)}
        </section>
      )}

      {utes.length > 0 && (
        <section className="mblock">
          <div className="mhead"><div><h2>Utes &amp; SUVs</h2><p className="muted">For the farm, the bach and the school run.</p></div><Link href="/vehicles?body=UTE&body=SUV" className="see-more">See all <span>→</span></Link></div>
          {rail(utes)}
        </section>
      )}

      <section className="mblock mtools">
        <div className="box">
          <h2><Calculator size={22} aria-hidden="true" /> What could you afford?</h2>
          <p className="muted">A quick estimate of repayments. Not an offer of finance.</p>
          <FinanceCalculator price={25000} />
        </div>
        <div className="box mguide">
          <h2><ClipboardCheck size={22} aria-hidden="true" /> Before you buy</h2>
          <ol>
            <li><b>Run the free vehicle check</b> on the listing: WoF, rego and stolen status.</li>
            <li><b>Check for money owing</b> on the PPSR (NZ$2.30). Unpaid finance can follow the car.</li>
            <li><b>Inspect it</b> in person, or book a pre-purchase inspection.</li>
            <li><b>Change of ownership</b>: buyer and seller both tell NZTA online.</li>
          </ol>
          <Link href="/safety" className="see-more">Safety tips <span>→</span></Link>
        </div>
      </section>

      <section className="mblock">
        <div className="mhead"><div><h2><Store size={22} aria-hidden="true" /> Featured dealers</h2><p className="muted">Registered motor vehicle traders on Kiosk.</p></div></div>
        <div className="mdealers">
          {DEMO_VEHICLES && DEMO_DEALERS.map((d) => (
            <Link key={d.name} href={`/vehicles?seller=TRADER`} className="mdealer" style={{ ["--dc" as string]: d.colour }}>
              <span className="mmono">{d.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}</span>
              <span><b>{d.name} <em className="badge badge-example">Example</em></b><small>{d.city}</small><small className="muted">{d.blurb}</small></span>
            </Link>
          ))}
          <Link href="/vehicles/sell" className="mdealer mdealer-cta"><span className="mmono">+</span><span><b>Are you a dealer?</b><small>List your stock free while Kiosk launches.</small></span></Link>
        </div>
      </section>

      {DEMO_VEHICLES && <p className="muted small-print">Vehicles and dealers marked “Example” are illustrations that show how Kiosk Motors works. They are not for sale.</p>}
    </div>
  );
}

function SearchCard({ total }: { total: number }) {
  const makes = Object.keys(MAKES).filter((m) => m !== "Other");
  return (
    <form className="msearch" action="/vehicles">
      <div className="msearch-tabs">
        <span className="on">Buy a vehicle</span>
        <Link href="/vehicles/sell">Sell my car</Link>
      </div>
      <div className="msearch-grid">
        <label>Make<select name="make" defaultValue=""><option value="">Any make</option>{makes.map((m) => <option key={m}>{m}</option>)}</select></label>
        <label>Model<input name="model" placeholder="Any model" /></label>
        <label>Year from<select name="yfrom" defaultValue=""><option value="">Any</option>{YEARS.map((y) => <option key={y}>{y}</option>)}</select></label>
        <label>Max price<select name="pmax" defaultValue=""><option value="">Any price</option>{PRICES.map((p) => <option key={p} value={p}>${p.toLocaleString("en-NZ")}</option>)}</select></label>
        <label>Location<select name="region" defaultValue=""><option value="">All of NZ</option>{REGIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        <button className="btn-accent"><Search size={18} aria-hidden="true" /> Show {total.toLocaleString("en-NZ")} vehicles</button>
      </div>
      <div className="msearch-quick">
        <span>Popular:</span>
        <Link href="/vehicles?make=Toyota&model=RAV4">Toyota RAV4</Link>
        <Link href="/vehicles?make=Ford&model=Ranger">Ford Ranger</Link>
        <Link href="/vehicles?fuel=ELECTRIC">Electric</Link>
        <Link href="/vehicles?pmax=15000">Under $15k</Link>
        <Link href="/vehicles?body=UTE&fuel=DIESEL">Diesel utes</Link>
      </div>
    </form>
  );
}

/* ===================== Resultados ===================== */

async function Results({ sp, f, items }: { sp: SP; f: Filters & { sort: string; page: number }; items: VItem[] }) {
  const total = items.length;
  const pages = Math.max(1, Math.ceil(total / PAGE));
  const page = Math.min(f.page, pages);
  const shown = items.slice((page - 1) * PAGE, page * PAGE);
  const [guides, saved] = await Promise.all([priceGuidesFor(shown), savedIds()]);
  const modelList = f.make ? MAKES[f.make] ?? [] : [];

  const qs = (patch: Record<string, string | string[] | null>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) for (const x of many(v)) p.append(k, x);
    for (const [k, v] of Object.entries(patch)) { p.delete(k); for (const x of v === null ? [] : Array.isArray(v) ? v : [v]) p.append(k, x); }
    const s = p.toString();
    return s ? `/vehicles?${s}` : "/vehicles?all=1";
  };
  const chips: [string, string][] = [];
  if (f.q) chips.push([`“${f.q}”`, qs({ q: null, page: null })]);
  if (f.make) chips.push([f.make, qs({ make: null, model: null, page: null })]);
  if (f.model) chips.push([f.model, qs({ model: null, page: null })]);
  if (f.yfrom || f.yto) chips.push([`${f.yfrom ?? "Any"} – ${f.yto ?? "now"}`, qs({ yfrom: null, yto: null, page: null })]);
  if (f.pmin || f.pmax) chips.push([`$${(f.pmin ?? 0).toLocaleString("en-NZ")} – ${f.pmax ? "$" + f.pmax.toLocaleString("en-NZ") : "any"}`, qs({ pmin: null, pmax: null, page: null })]);
  if (f.kmax) chips.push([`Up to ${f.kmax.toLocaleString("en-NZ")} km`, qs({ kmax: null, page: null })]);
  if (f.trans) chips.push([labelOf(TRANSMISSIONS, f.trans), qs({ trans: null, page: null })]);
  for (const b of f.body ?? []) chips.push([labelOf(BODY_TYPES, b), qs({ body: (f.body ?? []).filter((x) => x !== b), page: null })]);
  for (const x of f.fuel ?? []) chips.push([labelOf(FUELS, x), qs({ fuel: (f.fuel ?? []).filter((y) => y !== x), page: null })]);
  if (f.region) chips.push([labelOf(REGIONS, f.region), qs({ region: null, page: null })]);
  if (f.seller) chips.push([f.seller === "TRADER" ? "Dealers" : "Private sellers", qs({ seller: null, page: null })]);
  if (f.wof) chips.push(["Current WoF", qs({ wof: null, page: null })]);
  if (f.nznew) chips.push(["NZ new", qs({ nznew: null, page: null })]);
  const back = qs({});
  const title = [f.make, f.model].filter(Boolean).join(" ")
    || (f.body?.length === 1 ? labelOf(BODY_TYPES, f.body[0]) + "s" : f.fuel?.length === 1 ? labelOf(FUELS, f.fuel[0]) + " vehicles" : "Vehicles");

  return (
    <div className="motors">
      <nav className="muted crumbs"><Link href="/">Home</Link> › <Link href="/vehicles">Vehicles</Link> › Search</nav>
      <div className="mres-head">
        <h1>{title} for sale {f.region ? `in ${labelOf(REGIONS, f.region)}` : "in NZ"}</h1>
        <span className="muted">{total.toLocaleString("en-NZ")} {total === 1 ? "vehicle" : "vehicles"}</span>
      </div>

      <div className="with-sidebar mres">
        <input type="checkbox" id="mf-toggle" className="mf-toggle" />
        <label htmlFor="mf-toggle" className="btn-line mf-btn"><SlidersHorizontal size={16} aria-hidden="true" /> Filters{chips.length ? ` (${chips.length})` : ""}</label>
        <form className="filters vfilters" action="/vehicles">
          <div className="row-between"><strong><SlidersHorizontal size={15} aria-hidden="true" /> Filters</strong><Link href="/vehicles?all=1" className="muted">Clear all</Link></div>
          <input name="q" defaultValue={f.q} placeholder="Keyword (e.g. towbar)" aria-label="Keyword" />
          <label>Make
            <select name="make" defaultValue={f.make}><option value="">Any</option>{Object.keys(MAKES).filter((m) => m !== "Other").map((m) => <option key={m}>{m}</option>)}</select>
          </label>
          <label>Model<input name="model" defaultValue={f.model} list="qmodels" placeholder="Any" /></label>
          <datalist id="qmodels">{modelList.map((m) => <option key={m} value={m} />)}</datalist>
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
          <label>Max kms<select name="kmax" defaultValue={f.kmax ?? ""}><option value="">Any</option>{KMS.map((k) => <option key={k} value={k}>Up to {k.toLocaleString("en-NZ")} km</option>)}</select></label>
          <label>Transmission<select name="trans" defaultValue={f.trans}><option value="">Any</option>{TRANSMISSIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
          <fieldset><legend>Fuel</legend>{FUELS.map(([v, l]) => <label key={v} className="inline"><input type="checkbox" name="fuel" value={v} defaultChecked={f.fuel?.includes(v)} /> {l}</label>)}</fieldset>
          <fieldset><legend>Body type</legend>{BODY_TYPES.map(([v, l]) => <label key={v} className="inline"><input type="checkbox" name="body" value={v} defaultChecked={f.body?.includes(v)} /> {l}</label>)}</fieldset>
          <label>Location<select name="region" defaultValue={f.region}><option value="">All of NZ</option>{REGIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
          <label>Seller<select name="seller" defaultValue={f.seller}><option value="">Private and dealers</option><option value="PRIVATE">Private only</option><option value="TRADER">Dealers only</option></select></label>
          <label className="inline"><input type="checkbox" name="wof" value="1" defaultChecked={f.wof} /> Current WoF</label>
          <label className="inline"><input type="checkbox" name="nznew" value="1" defaultChecked={f.nznew} /> NZ new only</label>
          {f.sort !== "recent" && <input type="hidden" name="sort" value={f.sort} />}
          <button className="btn-dark">Show results</button>
        </form>

        <section>
          {chips.length > 0 && (
            <div className="mchips">{chips.map(([l, h]) => <Link key={l + h} href={h}>{l} <X size={13} aria-hidden="true" /></Link>)}<Link href="/vehicles?all=1" className="muted">Clear all</Link></div>
          )}
          <div className="msort">
            <span className="muted">Sort by</span>
            {SORTS.map(([v, l]) => <Link key={v} href={qs({ sort: v === "recent" ? null : v, page: null })} className={f.sort === v ? "on" : ""}>{l}</Link>)}
          </div>
          {shown.length === 0 ? (
            <div className="box empty-motors">
              <p><b>No vehicles match these filters yet.</b></p>
              <p className="muted">Try removing a filter, or <Link href="/vehicles/sell">list your own vehicle free</Link>.</p>
            </div>
          ) : (
            <div className="mrows">{shown.map((v) => <VRow key={v.id} v={v} guide={guides.get(v.id) ?? null} saved={saved.has(v.id)} back={back} />)}</div>
          )}
          {pages > 1 && (
            <nav className="pager" aria-label="Pages">
              {page > 1 && <Link href={qs({ page: String(page - 1) })}>← Previous</Link>}
              <span className="muted">Page {page} of {pages}</span>
              {page < pages && <Link href={qs({ page: String(page + 1) })}>Next →</Link>}
            </nav>
          )}
          <p className="muted small-print">Price labels compare each vehicle with similar ones on Kiosk (same make and model, ±2 years). They&apos;re a guide only, not a valuation.{DEMO_VEHICLES ? " Vehicles marked “Example” are illustrations, not for sale." : ""}</p>
        </section>
      </div>
    </div>
  );
}
