import Link from "next/link";
import { notFound } from "next/navigation";
import type { Vehicle } from "@prisma/client";
import { Calculator, Info, MessageCircle, Store } from "lucide-react";
import { DEMO_VEHICLES, demoBySlug } from "@/lib/vehicleCatalog";
import { priceGuidesFor } from "@/lib/vehicleData";
import { currentUserId } from "@/lib/auth";
import { activeDeal } from "@/lib/promo";
import { formatCarPrice, labelOf, REGIONS } from "@/lib/vehicles";
import { Countdown } from "@/components/Countdown";
import { VehicleGallery } from "@/components/VehicleGallery";
import { FinanceCalculator } from "@/components/FinanceCalculator";
import { SimilarVehicles } from "@/components/SimilarVehicles";
import { PriceGuideBox, PrivateSaleNote, VehicleCheck, VehicleHighlights, VehicleKeyFacts, VehicleSpecs } from "@/components/VehicleSections";

export const dynamic = "force-dynamic";

/** Página de um carro de EXEMPLO (não está à venda): mostra como fica um anúncio completo. */
export default async function ExampleVehicle({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = DEMO_VEHICLES ? demoBySlug(slug) : null;
  if (!d) notFound();
  const me = await currentUserId();
  const guide = (await priceGuidesFor([d])).get(d.id) ?? null;
  const deal = activeDeal(d);
  const v: Vehicle = {
    id: d.id, adId: d.id, plate: "EXAMPLE", vin: null, make: d.make, model: d.model, variant: d.variant, year: d.year, odometerKm: d.odometerKm,
    bodyType: d.bodyType, transmission: d.transmission, fuel: d.fuel, drive: d.drive, engineCc: d.engineCc, doors: d.bodyType === "UTE" ? 4 : 5,
    seats: d.bodyType === "VAN" ? 3 : d.bodyType === "CONVERTIBLE" ? 2 : 5, colour: null, rangeKm: d.fuel === "ELECTRIC" ? 420 : null,
    fuelEconomy: d.fuel === "ELECTRIC" ? null : d.fuel === "HYBRID" ? 4.6 : 7.8, importHistory: d.importHistory, owners: 1,
    wofExpiry: d.wofExpiry, regoExpiry: new Date(Date.now() + 210 * 864e5), serviceHistory: true,
    features: ["Reversing camera", "Apple CarPlay / Android Auto", "Adaptive cruise control", "Lane keep assist", "Autonomous emergency braking", "Climate control", "Alloy wheels", ...(d.bodyType === "UTE" ? ["Tow bar", "Canopy / tonneau cover"] : ["Keyless entry"])],
    region: d.region, sellerType: d.sellerType, traderNumber: null, cinImages: [], createdAt: d.createdAt,
  };

  return (
    <>
      <p className="notice example-note"><Info size={16} aria-hidden="true" /> <b>Example listing.</b> This vehicle is an illustration of how a Kiosk Motors listing looks. It is not for sale.</p>
      <nav className="muted crumbs"><Link href="/">Home</Link> › <Link href="/vehicles">Vehicles</Link> › <Link href={`/vehicles?make=${encodeURIComponent(d.make)}`}>{d.make}</Link> › <Link href={`/vehicles?make=${encodeURIComponent(d.make)}&model=${encodeURIComponent(d.model)}`}>{d.model}</Link></nav>
      <VehicleGallery images={d.images} title={d.title} />
      <div className="with-aside vlayout">
        <section>
          <div className="box"><h2>Overview</h2><VehicleKeyFacts v={v} /></div>
          <VehicleSpecs v={v} />
          {d.sellerType === "TRADER" && (
            <div className="box cin" id="cin">
              <h2>Consumer Information Notice</h2>
              <p>On a real dealer listing, the trader&apos;s registration number and the CIN for this vehicle appear here, as the Motor Vehicle Sales Act 2003 requires.</p>
            </div>
          )}
          <div className="box">
            <h2>Description</h2>
            <p>One careful owner, full service history and two keys. Recent service and new tyres. Clean interior, no smoking or pets. Happy for a pre-purchase inspection, and test drives are welcome by appointment.</p>
          </div>
          <div className="box">
            <h2><Calculator size={22} aria-hidden="true" /> Finance estimate</h2>
            <FinanceCalculator price={Math.round((deal ? deal.priceCents : d.priceCents) / 100)} />
          </div>
        </section>
        <aside>
          <div className="box stack">
            <div className="badges-inline"><span className="badge badge-example">Example</span>{deal && <span className="badge badge-deal">-{deal.percent}% flash deal</span>}</div>
            <h1>{d.title}</h1>
            <div className="price-row">
              <strong className={deal ? "price deal" : "price"}>{formatCarPrice(deal ? deal.priceCents : d.priceCents)}</strong>
              {deal && <s className="muted">{formatCarPrice(d.priceCents)}</s>}
            </div>
            {deal && <Countdown until={deal.endsAt.toISOString()} />}
            <PriceGuideBox guide={guide} />
            <VehicleHighlights v={v} />
            <span className="muted">{d.city}, {labelOf(REGIONS, d.region)}</span>
            <PrivateSaleNote v={v} />
            <button className="btn-accent wide" disabled title="Example listing"><MessageCircle size={16} aria-hidden="true" /> Chat with the seller</button>
            <small className="muted">Kiosk doesn&apos;t handle payments. Agree on everything in the chat, then create a receipt with an anti-fraud code.</small>
          </div>
          <VehicleCheck v={v} signedIn={!!me} adId={d.id} demo />
          <div className="box stack">
            <strong>{d.dealer ? <><Store size={16} aria-hidden="true" /> {d.dealer}</> : "Private seller"} <span className="badge badge-example">Example</span></strong>
            <span className="muted">{d.dealer ? "Registered motor vehicle trader" : "ID-verified seller"} · {d.city}</span>
          </div>
        </aside>
      </div>
      <SimilarVehicles exclude={d.id} make={d.make} body={d.bodyType} />
    </>
  );
}
