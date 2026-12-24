import Link from "next/link";
import type { Vehicle } from "@prisma/client";
import { Calendar, CarFront, CircleCheck, CircleAlert, CircleHelp, Cog, ExternalLink, Fuel, Gauge, Globe2, Lock, MapPin, Palette, Settings2, Users, Waypoints } from "lucide-react";
import {
  BODY_TYPES, CHECKS, DRIVES, FUELS, IMPORT_HISTORY, REGIONS, TRANSMISSIONS, expiryStatus, formatKm, labelOf, maskPlate, type priceGuide,
} from "@/lib/vehicles";
import { formatCarPrice as formatPrice } from "@/lib/vehicles";
import { CopyPlate } from "./CopyPlate";
import { PriceBadge } from "./VehicleCard";

/** Linha de destaques logo abaixo do título (ano, km, câmbio, combustível). */
export function VehicleHighlights({ v }: { v: Vehicle }) {
  return (
    <ul className="vhigh">
      <li><small>Year</small><b>{v.year}</b></li>
      <li><small>Odometer</small><b>{formatKm(v.odometerKm)}</b></li>
      <li><small>Transmission</small><b>{labelOf(TRANSMISSIONS, v.transmission)}</b></li>
      <li><small>Fuel</small><b>{labelOf(FUELS, v.fuel)}</b></li>
    </ul>
  );
}

/** Ficha técnica completa. */
export function VehicleSpecs({ v }: { v: Vehicle }) {
  const rows: [string, string | number | null | undefined][] = [
    ["Make", v.make], ["Model", v.model], ["Variant", v.variant], ["Year", v.year], ["Odometer", formatKm(v.odometerKm)],
    ["Body", labelOf(BODY_TYPES, v.bodyType)], ["Transmission", labelOf(TRANSMISSIONS, v.transmission)], ["Fuel", labelOf(FUELS, v.fuel)],
    ["Drive", v.drive ? labelOf(DRIVES, v.drive) : null], ["Engine", v.engineCc ? `${v.engineCc.toLocaleString("en-NZ")} cc` : null],
    ["Electric range", v.rangeKm ? `${v.rangeKm} km` : null], ["Fuel economy", v.fuelEconomy ? `${v.fuelEconomy} L/100km` : null],
    ["Doors", v.doors], ["Seats", v.seats], ["Colour", v.colour], ["Import history", labelOf(IMPORT_HISTORY, v.importHistory)],
    ["NZ owners", v.owners], ["Service history", v.serviceHistory ? "Available" : null], ["Location", labelOf(REGIONS, v.region)],
  ];
  const wof = expiryStatus(v.wofExpiry);
  const rego = expiryStatus(v.regoExpiry);
  return (
    <div className="box">
      <h2>Specifications</h2>
      <dl className="spec-grid">
        {rows.filter(([, val]) => val !== null && val !== undefined && val !== "").map(([k, val]) => (
          <div key={k}><dt>{k}</dt><dd>{val}</dd></div>
        ))}
      </dl>
      <h3 className="spec-sub">WoF and registration <small className="muted">(as stated by the seller)</small></h3>
      <div className="expiry-row">
        <ExpiryPill label="WoF / CoF" s={wof} />
        <ExpiryPill label="Rego" s={rego} />
      </div>
      {v.features.length > 0 && (
        <>
          <h3 className="spec-sub">Features</h3>
          <ul className="feature-list">{v.features.map((f) => <li key={f}><CircleCheck size={15} aria-hidden="true" /> {f}</li>)}</ul>
        </>
      )}
    </div>
  );
}

function ExpiryPill({ label, s }: { label: string; s: ReturnType<typeof expiryStatus> }) {
  const Icon = s.tone === "good" ? CircleCheck : s.tone === "unknown" ? CircleHelp : CircleAlert;
  return <span className={`exp exp-${s.tone}`}><Icon size={16} aria-hidden="true" /><b>{label}</b> {s.text}</span>;
}

function Check({ href, title, text, cost }: { href: string; title: string; text: string; cost: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="vcheck-item">
      <span><b>{title}</b><small>{text}</small></span>
      <span className={cost === "Free" ? "cost free" : "cost"}>{cost} <ExternalLink size={13} aria-hidden="true" /></span>
    </a>
  );
}

/**
 * "Free vehicle check": só para quem entrou (login Google). Mostra a placa e leva para os sites oficiais.
 * O Kiosk não consulta o Motor Vehicle Register nem mostra quem é o dono (Privacy Act 2020).
 */
export function VehicleCheck({ v, signedIn, adId, demo = false }: { v: Vehicle; signedIn: boolean; adId: string; demo?: boolean }) {
  if (!signedIn && !demo) {
    return (
      <div className="box vcheck locked">
        <h2><Lock size={20} aria-hidden="true" /> Free vehicle check</h2>
        <div className="nzplate masked" aria-label="Number plate hidden"><span>{maskPlate(v.plate)}</span></div>
        <p>Sign in to see the number plate and check this vehicle for free on official NZ websites: WoF and rego expiry, stolen vehicle status, safety rating and more.</p>
        <Link href={`/login?next=${encodeURIComponent(`/listing/${adId}#check`)}`} className="btn-accent">Sign in with Google to check</Link>
      </div>
    );
  }
  return (
    <div className="box vcheck" id="check">
      <h2>Free vehicle check</h2>
      <p className="muted">{demo ? "On a real listing, signed-in buyers see the plate here and check it for free on the official sites below." : "Copy the plate and paste it on each official site. It takes about 2 minutes and can save you thousands."}</p>
      <div className="vcheck-plate">
        {demo ? <div className="nzplate masked"><span>EXAMPLE</span></div> : <CopyPlate plate={v.plate} />}
        {v.vin && <span className="muted">VIN / chassis: <b className="mono">{v.vin}</b></span>}
      </div>
      <div className="vcheck-list">
        <Check href={CHECKS.nzta} title="WoF and rego expiry" text="NZ Transport Agency (NZTA): licence and last WoF/CoF dates" cost="Free" />
        <Check href={CHECKS.police} title="Stolen vehicle check" text="NZ Police: is this plate reported stolen?" cost="Free" />
        <Check href={demo ? "https://www.carjam.co.nz/" : CHECKS.carjam(v.plate)} title="Basic vehicle report" text="CarJam: WoF, rego and basic details (full reports are paid)" cost="Free" />
        <Check href={CHECKS.rightcar} title="Safety rating and fuel economy" text="Rightcar (NZTA): safety stars, emissions and running costs" cost="Free" />
        <Check href={CHECKS.ppsr} title="Money owing (PPSR)" text="Companies Office: is there finance secured on this vehicle?" cost="NZ$2.30" />
        {v.traderNumber && <Check href={CHECKS.traders} title={`Is ${v.traderNumber} a registered trader?`} text="Motor Vehicle Traders Register (MBIE)" cost="Free" />}
      </div>
      <details className="vcheck-more">
        <summary>Before you pay: 4 steps</summary>
        <ol>
          <li>Run the checks above. If the PPSR shows money owing, ask the seller to clear it before you pay: otherwise the lender could repossess the car.</li>
          <li>See the car in person and compare the plate and VIN with the listing.</li>
          <li>Consider a pre-purchase inspection (AA, VTNZ or a mechanic you trust).</li>
          <li>Seller and buyer both notify the change of ownership on the <a href={CHECKS.changeOwner} target="_blank" rel="noreferrer">NZTA website</a>. Then create a Kiosk receipt from the chat.</li>
        </ol>
        <p className="muted">More: <a href={CHECKS.buyingGuide} target="_blank" rel="noreferrer">govt.nz guide to buying a used car</a>.</p>
      </details>
      <small className="muted">Kiosk doesn't look up or show the owner's personal details. Checks run on the official websites, under their own terms.</small>
    </div>
  );
}

/** Vendedor profissional: nº do Motor Vehicle Traders Register e o CIN na mesma página (exigência legal). */
export function DealerCin({ v }: { v: Vehicle }) {
  if (v.sellerType !== "TRADER") return null;
  return (
    <div className="box cin" id="cin">
      <h2>Consumer Information Notice</h2>
      <p>Sold by a registered motor vehicle trader <b>{v.traderNumber}</b>. <a href={CHECKS.traders} target="_blank" rel="noreferrer">Check the register</a>.</p>
      <div className="cin-imgs">
        {v.cinImages.map((src, i) => <a key={src} href={src} target="_blank" rel="noreferrer"><img src={src} alt={`Consumer Information Notice, page ${i + 1}`} /></a>)}
      </div>
      <small className="muted">Buying from a registered trader gives you extra rights under the Consumer Guarantees Act 1993 and access to the Motor Vehicle Disputes Tribunal.</small>
    </div>
  );
}

export function PrivateSaleNote({ v }: { v: Vehicle }) {
  if (v.sellerType === "TRADER") return null;
  return <small className="muted">Private sale: the Consumer Guarantees Act doesn't apply, so run the free check and inspect the vehicle before you buy.</small>;
}

export function PriceGuideBox({ guide }: { guide: ReturnType<typeof priceGuide> }) {
  if (!guide) return null;
  return (
    <div className="pg-box">
      <PriceBadge guide={guide} />
      <small className="muted">Similar vehicles on Kiosk: median {formatPrice(guide.median)} ({guide.count} listings).</small>
    </div>
  );
}

/** Fatos principais com ícones (estilo portal automotivo). */
export function VehicleKeyFacts({ v }: { v: Vehicle }) {
  const facts: [typeof Calendar, string, string | null][] = [
    [Calendar, "Year", String(v.year)],
    [Gauge, "Odometer", formatKm(v.odometerKm)],
    [Settings2, "Transmission", labelOf(TRANSMISSIONS, v.transmission)],
    [Fuel, "Fuel", labelOf(FUELS, v.fuel)],
    [Cog, v.fuel === "ELECTRIC" ? "Range" : "Engine", v.fuel === "ELECTRIC" ? (v.rangeKm ? `${v.rangeKm} km` : null) : v.engineCc ? `${(v.engineCc / 1000).toFixed(1)} L` : null],
    [CarFront, "Body", labelOf(BODY_TYPES, v.bodyType)],
    [Waypoints, "Drive", v.drive ? labelOf(DRIVES, v.drive) : null],
    [Users, "Seats", v.seats ? String(v.seats) : null],
    [Palette, "Colour", v.colour],
    [Globe2, "History", labelOf(IMPORT_HISTORY, v.importHistory)],
    [MapPin, "Location", labelOf(REGIONS, v.region)],
  ];
  return (
    <ul className="vfacts">
      {facts.filter(([, , val]) => val).map(([Icon, k, val]) => (
        <li key={k}><Icon size={22} strokeWidth={1.7} aria-hidden="true" /><span><small>{k}</small><b>{val}</b></span></li>
      ))}
    </ul>
  );
}
