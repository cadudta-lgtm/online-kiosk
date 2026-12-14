"use client";

import { useState } from "react";
import { createVehicleAd } from "@/lib/vehicleActions";
import { MAX_PHOTOS, MIN_PHOTOS } from "@/lib/categories";
import { ActionForm } from "@/components/ActionForm";
import { PhotoUploader } from "@/components/PhotoUpload";
import { BODY_TYPES, CHECKS, DRIVES, FEATURES, FUELS, IMPORT_HISTORY, MAKES, REGIONS, TRANSMISSIONS } from "@/lib/vehicles";

const Options = ({ list }: { list: readonly (readonly [string, string])[] }) => <>{list.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</>;

export function VehicleForm() {
  const [make, setMake] = useState("");
  const [fuel, setFuel] = useState("");
  const [seller, setSeller] = useState("PRIVATE");
  const models = MAKES[make] ?? [];
  const thisYear = new Date().getFullYear();

  return (
    <ActionForm action={createVehicleAd} submit="Publish vehicle" pendingLabel="Publishing…" className="box form vform">
      <h2>1. Number plate</h2>
      <div className="row">
        <label>NZ number plate *
          <input name="plate" required maxLength={8} placeholder="ABC123" className="plate-input" autoCapitalize="characters" />
        </label>
        <label>VIN or chassis number (optional)
          <input name="vin" maxLength={20} placeholder="17 characters, e.g. JTDBR32E…" autoCapitalize="characters" />
        </label>
      </div>
      <p className="hint">The plate is only shown to signed-in buyers so they can run free official checks (WoF, rego, stolen, money owing). We never show the owner's details.</p>

      <h2>2. The vehicle</h2>
      <div className="row">
        <label>Make *
          <select name="make" required defaultValue="" onChange={(e) => setMake(e.target.value)}>
            <option value="" disabled>Choose…</option>
            {Object.keys(MAKES).map((m) => <option key={m}>{m}</option>)}
          </select>
        </label>
        {make === "Other" && <label>Make name *<input name="makeOther" required maxLength={30} /></label>}
        <label>Model *
          <input name="model" required maxLength={40} list="vmodels" placeholder={models[0] ? `e.g. ${models[0]}` : ""} />
          <datalist id="vmodels">{models.map((m) => <option key={m} value={m} />)}</datalist>
        </label>
      </div>
      <div className="row">
        <label>Variant / trim<input name="variant" maxLength={40} placeholder="e.g. GX Hybrid" /></label>
        <label>Year *<input name="year" required inputMode="numeric" min={1950} max={thisYear + 1} type="number" placeholder={String(thisYear - 6)} /></label>
        <label>Odometer (km) *<input name="odometerKm" required inputMode="numeric" placeholder="e.g. 85000" /></label>
      </div>
      <div className="row">
        <label>Body type *<select name="bodyType" required defaultValue=""><option value="" disabled>Choose…</option><Options list={BODY_TYPES} /></select></label>
        <label>Transmission *<select name="transmission" required defaultValue=""><option value="" disabled>Choose…</option><Options list={TRANSMISSIONS} /></select></label>
        <label>Fuel *<select name="fuel" required defaultValue="" onChange={(e) => setFuel(e.target.value)}><option value="" disabled>Choose…</option><Options list={FUELS} /></select></label>
      </div>
      <div className="row">
        <label>Drive<select name="drive" defaultValue=""><option value="">—</option><Options list={DRIVES} /></select></label>
        <label>Engine (cc)<input name="engineCc" inputMode="numeric" placeholder={fuel === "ELECTRIC" ? "—" : "e.g. 1800"} disabled={fuel === "ELECTRIC"} /></label>
        {(fuel === "ELECTRIC" || fuel === "PLUGIN_HYBRID") && <label>Electric range (km)<input name="rangeKm" inputMode="numeric" placeholder="e.g. 400" /></label>}
        {fuel !== "ELECTRIC" && <label>Fuel economy (L/100km)<input name="fuelEconomy" inputMode="decimal" placeholder="e.g. 5.4" /></label>}
      </div>
      <div className="row">
        <label>Colour<input name="colour" maxLength={30} placeholder="e.g. Silver" /></label>
        <label>Doors<input name="doors" inputMode="numeric" placeholder="5" /></label>
        <label>Seats<input name="seats" inputMode="numeric" placeholder="5" /></label>
      </div>

      <h2>3. History</h2>
      <div className="row">
        <label>Import history *<select name="importHistory" defaultValue="NZ_NEW"><Options list={IMPORT_HISTORY} /></select></label>
        <label>NZ owners<input name="owners" inputMode="numeric" placeholder="e.g. 2" /></label>
      </div>
      <div className="row">
        <label>WoF / CoF expires<input name="wofExpiry" type="date" /></label>
        <label>Rego (licence) expires<input name="regoExpiry" type="date" /></label>
      </div>
      <p className="hint">Not sure? <a href={CHECKS.nzta} target="_blank" rel="noreferrer">Check the WoF and rego dates on the NZTA website</a> with your plate.</p>
      <label className="inline"><input type="checkbox" name="serviceHistory" /> Service history / logbook available</label>

      <h2>4. Features</h2>
      <div className="feature-picks">
        {FEATURES.map((f) => <label key={f} className="chip-check"><input type="checkbox" name="features" value={f} /><span>{f}</span></label>)}
      </div>

      <h2>5. Price, location and photos</h2>
      <div className="row">
        <label>Price (NZ$) *<input name="price" required inputMode="decimal" placeholder="e.g. 18990" /></label>
        <label>Region *<select name="region" required defaultValue=""><option value="" disabled>Choose…</option><Options list={REGIONS} /></select></label>
        <label>Town / city *<input name="city" required placeholder="e.g. Hamilton" /></label>
      </div>
      <label>Description * (condition, recent work, reason for selling)<textarea name="description" rows={6} required minLength={30} /></label>
      <p className="hint">Tip: show the front, back, both sides, interior, dashboard with the odometer and the engine bay. You can blur the plate in photos if you prefer.</p>
      <PhotoUploader name="images" min={MIN_PHOTOS} max={MAX_PHOTOS} />

      <h2>6. Who is selling</h2>
      <fieldset className="inline-group">
        <label className="inline"><input type="radio" name="sellerType" value="PRIVATE" defaultChecked onChange={() => setSeller("PRIVATE")} /> Private seller</label>
        <label className="inline"><input type="radio" name="sellerType" value="TRADER" onChange={() => setSeller("TRADER")} /> Registered motor vehicle trader (dealer)</label>
      </fieldset>
      {seller === "PRIVATE" ? (
        <label className="inline declare"><input type="checkbox" name="declarePrivate" />
          <span>I'm selling my own vehicle privately, not in trade. (Under the Motor Vehicle Sales Act 2003, selling more than 6 vehicles in 12 months generally means you must register as a trader.)</span>
        </label>
      ) : (
        <div className="trader-box">
          <label>Motor Vehicle Traders Register number *<input name="traderNumber" placeholder="M123456" autoCapitalize="characters" /></label>
          <p className="hint">Buyers can confirm it on the free <a href={CHECKS.traders} target="_blank" rel="noreferrer">Motor Vehicle Traders Register</a>.</p>
          <strong>Consumer Information Notice (CIN) *</strong>
          <p className="hint">The law requires the CIN to be shown on the same page as the vehicle. Upload a clear photo of it (and of the EECA fuel economy label, if you have it). <a href={CHECKS.cinGuide} target="_blank" rel="noreferrer">What goes on a CIN</a></p>
          <PhotoUploader name="cinImages" min={1} max={3} />
        </div>
      )}
      <label className="inline declare"><input type="checkbox" name="declareAccurate" required />
        <span>The details above are true, including the odometer reading, and I'll disclose any known damage or money owing (Fair Trading Act 1986).</span>
      </label>
    </ActionForm>
  );
}
